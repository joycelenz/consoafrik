from flask import Flask, render_template, request, redirect, url_for, jsonify
from models import db, Repondant, Produit, Achat
import json
import os
import math

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'consoafrik-secret-2024')
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///consoafrik.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

PRODUITS_PREDEFINIS = {
    "Céréales & Féculents": ["Riz", "Maïs", "Mil", "Sorgho", "Farine de blé", "Pâtes alimentaires", "Pain"],
    "Légumes": ["Tomates", "Oignons", "Poivrons", "Aubergines", "Gombo", "Épinards", "Carottes", "Haricots verts"],
    "Fruits": ["Bananes", "Mangues", "Oranges", "Papayes", "Ananas", "Avocats"],
    "Viandes & Poissons": ["Poulet", "Bœuf", "Porc", "Poisson frais", "Poisson fumé", "Sardines en conserve"],
    "Légumineuses": ["Haricots secs", "Arachides", "Niébé", "Soja", "Lentilles"],
    "Huiles & Graisses": ["Huile de palme", "Huile végétale", "Beurre de karité"],
    "Produits laitiers": ["Lait en poudre", "Lait frais", "Yaourt"],
    "Condiments & Épices": ["Sel", "Cube Maggi", "Piment", "Ail", "Gingembre", "Tomate concentrée"],
    "Boissons": ["Eau minérale", "Jus de fruits", "Sodas"],
    "Autres": ["Sucre", "Café/Thé", "Conserves diverses"]
}

TRANCHES_AGE = ["15-24 ans", "25-34 ans", "35-44 ans", "45-54 ans", "55 ans et plus"]

def get_tranche_age(age):
    if age < 25: return "15-24 ans"
    elif age < 35: return "25-34 ans"
    elif age < 45: return "35-44 ans"
    elif age < 55: return "45-54 ans"
    else: return "55 ans et plus"

def to_mensuel(montant, frequence):
    return montant * 4 if frequence == 'hebdomadaire' else montant

def get_recommandation(budget_mensuel, taille_foyer):
    bpp = budget_mensuel / max(taille_foyer, 1)
    if bpp < 15000:
        return {
            "niveau": "Insuffisant", "couleur": "danger", "icone": "⚠️",
            "budget_par_personne": round(bpp),
            "conseil": "Votre budget alimentaire est très limité. Privilégiez les légumineuses (haricots, arachides, niébé), les céréales locales et les légumes de saison qui sont très nutritifs et peu coûteux. Évitez les produits transformés."
        }
    elif bpp < 30000:
        return {
            "niveau": "Modéré", "couleur": "warning", "icone": "📊",
            "budget_par_personne": round(bpp),
            "conseil": "Budget acceptable. Vous couvrez les besoins de base. Essayez d'inclure 2 à 3 portions de protéines par semaine (poisson, œufs, légumineuses) et variez vos légumes pour un meilleur apport nutritif."
        }
    elif bpp < 50000:
        return {
            "niveau": "Satisfaisant", "couleur": "success", "icone": "✅",
            "budget_par_personne": round(bpp),
            "conseil": "Bon budget ! Vous pouvez vous permettre une alimentation variée et équilibrée. Incluez régulièrement viandes, poissons, fruits et légumes frais. Pensez à diversifier vos sources de protéines."
        }
    else:
        return {
            "niveau": "Confortable", "couleur": "info", "icone": "🌟",
            "budget_par_personne": round(bpp),
            "conseil": "Excellent budget alimentaire. Profitez de la diversité des aliments frais et locaux. Réduisez les produits ultra-transformés et privilégiez les circuits courts pour soutenir les producteurs locaux."
        }

@app.route('/')
def index():
    total = Repondant.query.count()
    return render_template('index.html', total=total)

@app.route('/enquete')
def enquete():
    return render_template('enquete.html', produits=PRODUITS_PREDEFINIS)

@app.route('/soumettre', methods=['POST'])
def soumettre():
    try:
        data = request.form
        repondant = Repondant(
            nom=data.get('nom', '').strip(),
            age=int(data['age']),
            sexe=data['sexe'],
            ville=data['ville'].strip(),
            taille_foyer=int(data['taille_foyer']),
            budget=float(data['budget']),
            frequence_budget=data['frequence_budget']
        )
        db.session.add(repondant)
        db.session.flush()

        noms = request.form.getlist('produit_nom[]')
        quantites = request.form.getlist('quantite[]')
        prix = request.form.getlist('prix_unitaire[]')
        unites = request.form.getlist('unite[]')

        for i, nom_produit in enumerate(noms):
            if not nom_produit.strip():
                continue
            produit = Produit.query.filter_by(nom=nom_produit.strip()).first()
            if not produit:
                cat = "Autres"
                for categorie, liste in PRODUITS_PREDEFINIS.items():
                    if nom_produit.strip() in liste:
                        cat = categorie
                        break
                produit = Produit(nom=nom_produit.strip(), categorie=cat)
                db.session.add(produit)
                db.session.flush()

            achat = Achat(
                repondant_id=repondant.id,
                produit_id=produit.id,
                quantite=float(quantites[i]) if i < len(quantites) and quantites[i] else 1,
                prix_unitaire=float(prix[i]) if i < len(prix) and prix[i] else 0,
                unite=unites[i] if i < len(unites) and unites[i] else 'unité'
            )
            db.session.add(achat)

        db.session.commit()
        return redirect(url_for('merci'))
    except Exception as e:
        db.session.rollback()
        return render_template('erreur.html', message=str(e)), 400

@app.route('/merci')
def merci():
    total = Repondant.query.count()
    return render_template('merci.html', total=total)

@app.route('/analyses')
def analyses():
    total = Repondant.query.count()
    if total == 0:
        return render_template('analyses.html', pas_de_donnees=True, total=0)

    repondants = Repondant.query.all()

    # Produits les plus consommés par tranche d'âge
    data_age = {tr: {} for tr in TRANCHES_AGE}
    for r in repondants:
        tr = get_tranche_age(r.age)
        for achat in r.achats:
            nom = achat.produit.nom
            data_age[tr][nom] = data_age[tr].get(nom, 0) + 1

    top_par_age = {}
    for tr, produits in data_age.items():
        if produits:
            top_par_age[tr] = sorted(produits.items(), key=lambda x: x[1], reverse=True)[:5]
        else:
            top_par_age[tr] = []

    # Top 10 produits global
    comptage_global = {}
    for r in repondants:
        for achat in r.achats:
            nom = achat.produit.nom
            comptage_global[nom] = comptage_global.get(nom, 0) + 1
    top_global = sorted(comptage_global.items(), key=lambda x: x[1], reverse=True)[:10]

    # Budgets
    budgets = [to_mensuel(r.budget, r.frequence_budget) for r in repondants]
    budget_moyen = round(sum(budgets) / len(budgets)) if budgets else 0
    budget_max = round(max(budgets)) if budgets else 0
    budget_min = round(min(budgets)) if budgets else 0

    # Répartition par sexe
    hommes = sum(1 for r in repondants if r.sexe == 'Homme')
    femmes = sum(1 for r in repondants if r.sexe == 'Femme')

    # Répartition par tranche d'âge
    repartition_age = {tr: sum(1 for r in repondants if get_tranche_age(r.age) == tr) for tr in TRANCHES_AGE}

    # Répartition par ville (top 6)
    villes = {}
    for r in repondants:
        villes[r.ville] = villes.get(r.ville, 0) + 1
    top_villes = sorted(villes.items(), key=lambda x: x[1], reverse=True)[:6]

    return render_template('analyses.html',
        pas_de_donnees=False,
        total=total,
        top_global=json.dumps(top_global),
        top_par_age=json.dumps({k: v for k, v in top_par_age.items()}),
        budget_moyen=budget_moyen,
        budget_max=budget_max,
        budget_min=budget_min,
        hommes=hommes,
        femmes=femmes,
        repartition_age=json.dumps(repartition_age),
        top_villes=json.dumps(top_villes),
        tranches=json.dumps(TRANCHES_AGE)
    )

@app.route('/apropos')
def apropos():
    return render_template('apropos.html')

@app.route('/api/recommandation', methods=['POST'])
def api_recommandation():
    data = request.json
    budget = float(data.get('budget', 0))
    frequence = data.get('frequence', 'mensuel')
    taille = int(data.get('taille_foyer', 1))
    budget_m = to_mensuel(budget, frequence)
    result = get_recommandation(budget_m, taille)
    result['budget_mensuel_total'] = round(budget_m)
    return jsonify(result)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        for cat, produits in PRODUITS_PREDEFINIS.items():
            for nom in produits:
                if not Produit.query.filter_by(nom=nom).first():
                    db.session.add(Produit(nom=nom, categorie=cat))
        db.session.commit()
    app.run(debug=True)
