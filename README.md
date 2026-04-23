# 🌿 ConsoAfrik
**Améliorez votre consommation, suivez votre alimentation.**

Application de collecte et d'analyse des données alimentaires — Projet INF232

---

## 🚀 Déploiement sur Render.com (Gratuit)

### Étape 1 — Préparer le code sur GitHub
1. Créez un compte sur [github.com](https://github.com)
2. Créez un nouveau dépôt public nommé `consoafrik`
3. Uploadez tous les fichiers du projet dans ce dépôt

### Étape 2 — Déployer sur Render
1. Créez un compte sur [render.com](https://render.com)
2. Cliquez sur **"New +"** → **"Web Service"**
3. Connectez votre dépôt GitHub `consoafrik`
4. Remplissez les paramètres :
   - **Name** : `consoafrik`
   - **Environment** : `Python 3`
   - **Build Command** : `pip install -r requirements.txt && python init_db.py`
   - **Start Command** : `gunicorn app:app --workers 2 --bind 0.0.0.0:$PORT`
5. Ajoutez une variable d'environnement :
   - **Key** : `SECRET_KEY`
   - **Value** : `consoafrik-prod-2024-secret`
6. Cliquez sur **"Create Web Service"**

Votre application sera disponible à l'adresse :
`https://consoafrik.onrender.com`

---

## 💻 Lancer en local (test)

```bash
# Installer les dépendances
pip install -r requirements.txt

# Initialiser la base de données
python init_db.py

# Lancer l'application
python app.py
```

Ouvrir : http://localhost:5000

---

## 📁 Structure du projet

```
consoafrik/
├── app.py              # Application Flask principale
├── models.py           # Modèles base de données
├── init_db.py          # Script d'initialisation
├── requirements.txt    # Dépendances Python
├── Procfile            # Configuration Render
├── templates/
│   ├── base.html       # Template de base (navigation + footer)
│   ├── index.html      # Page d'accueil
│   ├── enquete.html    # Formulaire de collecte (3 étapes)
│   ├── analyses.html   # Page d'analyses et graphiques
│   ├── apropos.html    # Page à propos
│   ├── merci.html      # Page de confirmation
│   └── erreur.html     # Page d'erreur
└── static/
    ├── css/style.css   # Styles (thème africain vert & or)
    └── js/
        ├── main.js     # Navigation mobile
        ├── enquete.js  # Logique formulaire multi-étapes
        └── analyses.js # Graphiques Chart.js
```

---

## 🛠 Technologies utilisées

| Technologie | Rôle |
|-------------|------|
| Python + Flask | Backend web |
| SQLAlchemy + SQLite | Base de données |
| HTML/CSS | Interface utilisateur |
| Chart.js | Graphiques interactifs |
| Gunicorn | Serveur de production |
| Render.com | Hébergement gratuit |

---

## 📊 Fonctionnalités

- ✅ Formulaire de collecte en 3 étapes
- ✅ Sélection de produits prédéfinis + champ libre
- ✅ Recommandation budgétaire en temps réel
- ✅ Graphique produits les plus consommés
- ✅ Analyse par tranche d'âge
- ✅ Simulateur de budget alimentaire
- ✅ Application responsive (mobile/desktop)
- ✅ Déployable en ligne gratuitement
