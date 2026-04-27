// =============================================
// CONSOAFRIK — Gestion du formulaire enquête
// =============================================

let produitsSelectionnes = {};

// Navigation entre étapes
function allerEtape(num) {
    // Validation avant de passer à l'étape suivante
    if (num === 2) {
        const age = document.getElementById('age').value;
        const sexe = document.getElementById('sexe').value;
        const ville = document.getElementById('ville').value;
        const foyer = document.getElementById('taille_foyer').value;
        if (!age || !sexe || !ville || !foyer) {
            alert('Veuillez remplir tous les champs obligatoires (*)');
            return;
        }
    }
    if (num === 3) {
        const budget = document.getElementById('budget').value;
        const freq = document.getElementById('frequence_budget').value;
        if (!budget || !freq) {
            alert('Veuillez renseigner votre budget et sa fréquence.');
            return;
        }
    }

    // Cacher tous les blocs
    document.querySelectorAll('.bloc-form').forEach(b => b.classList.remove('actif'));
    document.getElementById('bloc-' + num).classList.add('actif');

    // Mettre à jour la barre d'étapes
    for (let i = 1; i <= 3; i++) {
        const etape = document.getElementById('etape-' + i);
        etape.classList.remove('active', 'done');
        if (i < num) etape.classList.add('done');
        else if (i === num) etape.classList.add('active');
    }

    // Scroll vers le haut du formulaire
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Sélection / désélection d'un produit
function toggleProduit(nom, ajouter) {
    if (ajouter) {
        if (!produitsSelectionnes[nom]) {
            produitsSelectionnes[nom] = { quantite: 1, prix: 0, unite: 'kg' };
        }
    } else {
        delete produitsSelectionnes[nom];
    }
    renderAchats();
}

// Ajouter un produit libre
function ajouterProduitLibre() {
    const input = document.getElementById('produit-libre');
    const nom = input.value.trim();
    if (!nom) {
        alert('Veuillez entrer le nom du produit.');
        return;
    }
    if (produitsSelectionnes[nom]) {
        alert('Ce produit est déjà dans votre liste.');
        return;
    }
    produitsSelectionnes[nom] = { quantite: 1, prix: 0, unite: 'kg' };
    input.value = '';
    renderAchats();
}

// Afficher le tableau des achats
function renderAchats() {
    const container = document.getElementById('liste-achats');
    const msgVide = document.getElementById('msg-vide');
    const noms = Object.keys(produitsSelectionnes);

    if (noms.length === 0) {
        msgVide.style.display = 'block';
        container.innerHTML = '';
        return;
    }

    msgVide.style.display = 'none';

    container.innerHTML = noms.map(nom => {
        const p = produitsSelectionnes[nom];
        return `
        <div class="achat-ligne" id="ligne-${CSS.escape(nom)}">
            <div style="font-weight: 600; font-size: 0.9rem;">
                🛒 ${nom}
                <input type="hidden" name="produit_nom[]" value="${nom}">
            </div>
            <div>
                <input type="number" name="quantite[]" value="${p.quantite}" min="0.1" step="0.1"
                    placeholder="Qté" style="padding: 0.4rem 0.6rem; font-size: 0.85rem;"
                    onchange="majProduit('${nom}', 'quantite', this.value)">
            </div>
            <div>
                <input type="number" name="prix_unitaire[]" value="${p.prix}" min="0"
                    placeholder="Prix (FCFA)" style="padding: 0.4rem 0.6rem; font-size: 0.85rem;"
                    onchange="majProduit('${nom}', 'prix', this.value)">
            </div>
            <div>
                <select name="unite[]" style="padding: 0.4rem 0.6rem; font-size: 0.85rem;"
                    onchange="majProduit('${nom}', 'unite', this.value)">
                    <option value="kg" ${p.unite === 'kg' ? 'selected' : ''}>kg</option>
                    <option value="g" ${p.unite === 'g' ? 'selected' : ''}>g</option>
                    <option value="litre" ${p.unite === 'litre' ? 'selected' : ''}>litre</option>
                    <option value="unité" ${p.unite === 'unité' ? 'selected' : ''}>unité</option>
                    <option value="paquet" ${p.unite === 'paquet' ? 'selected' : ''}>paquet</option>
                    <option value="botte" ${p.unite === 'botte' ? 'selected' : ''}>botte</option>
                </select>
            </div>
            <button type="button" class="btn-suppr" onclick="supprimerProduit('${nom}')">✕</button>
        </div>`;
    }).join('');
}

function majProduit(nom, champ, valeur) {
    if (produitsSelectionnes[nom]) {
        produitsSelectionnes[nom][champ] = valeur;
    }
}

function supprimerProduit(nom) {
    delete produitsSelectionnes[nom];
    // Décocher la checkbox si elle existe
    const checkId = 'p_' + nom.replace(/ /g, '_');
    const check = document.getElementById(checkId);
    if (check) check.checked = false;
    renderAchats();
}

// Recommandation en temps réel (étape 2)
function calculerRecommandation() {
    const budget = parseFloat(document.getElementById('budget').value);
    const frequence = document.getElementById('frequence_budget').value;
    const foyer = parseInt(document.getElementById('taille_foyer').value) || 1;

    if (!budget || !frequence) return;

    fetch('/api/recommandation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget, frequence, taille_foyer: foyer })
    })
    .then(r => r.json())
    .then(data => {
        const div = document.getElementById('recommandation-live');
        const carte = document.getElementById('reco-carte');
        div.classList.remove('hidden');
        carte.className = 'recommandation-carte ' + data.couleur;
        document.getElementById('reco-niveau').textContent = data.icone + ' Budget ' + data.niveau;
        document.getElementById('reco-conseil').textContent = data.conseil;
        document.getElementById('reco-bpp').textContent = data.budget_par_personne.toLocaleString('fr-FR');
    });
}

// Écouter les changements sur les champs budget
document.addEventListener('DOMContentLoaded', () => {
    ['budget', 'frequence_budget'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', calculerRecommandation);
    });

    // Validation avant soumission
    document.getElementById('formEnquete').addEventListener('submit', (e) => {
        if (Object.keys(produitsSelectionnes).length === 0) {
            e.preventDefault();
            alert('Veuillez sélectionner au moins un produit acheté.');
            return;
        }
        document.getElementById('btn-soumettre').textContent = '⏳ Envoi en cours...';
        document.getElementById('btn-soumettre').disabled = true;
    });
});
