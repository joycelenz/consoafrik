"""
Script d'initialisation de la base de données.
À exécuter une seule fois avant le démarrage.
"""
from app import app, db, PRODUITS_PREDEFINIS
from models import Produit

with app.app_context():
    db.create_all()
    for cat, produits in PRODUITS_PREDEFINIS.items():
        for nom in produits:
            if not Produit.query.filter_by(nom=nom).first():
                db.session.add(Produit(nom=nom, categorie=cat))
    db.session.commit()
    print("✅ Base de données initialisée avec succès !")
    print(f"   {Produit.query.count()} produits enregistrés.")
