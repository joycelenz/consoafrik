from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Repondant(db.Model):
    __tablename__ = 'repondants'
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=True)
    age = db.Column(db.Integer, nullable=False)
    sexe = db.Column(db.String(10), nullable=False)
    ville = db.Column(db.String(100), nullable=False)
    taille_foyer = db.Column(db.Integer, nullable=False)
    budget = db.Column(db.Float, nullable=False)
    frequence_budget = db.Column(db.String(20), nullable=False)
    date_soumission = db.Column(db.DateTime, default=datetime.utcnow)
    achats = db.relationship('Achat', backref='repondant', lazy=True, cascade="all, delete-orphan")

class Produit(db.Model):
    __tablename__ = 'produits'
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False, unique=True)
    categorie = db.Column(db.String(50), nullable=False)
    achats = db.relationship('Achat', backref='produit', lazy=True)

class Achat(db.Model):
    __tablename__ = 'achats'
    id = db.Column(db.Integer, primary_key=True)
    repondant_id = db.Column(db.Integer, db.ForeignKey('repondants.id'), nullable=False)
    produit_id = db.Column(db.Integer, db.ForeignKey('produits.id'), nullable=False)
    quantite = db.Column(db.Float, nullable=False)
    prix_unitaire = db.Column(db.Float, nullable=False)
    unite = db.Column(db.String(20), nullable=False)
