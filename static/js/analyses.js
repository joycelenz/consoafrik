// =============================================
// CONSOAFRIK — Graphiques d'analyses
// =============================================

const VERT = '#1a7a4a';
const VERT_CLAIR = '#2da866';
const OR = '#d4920a';
const OR_CLAIR = '#f0aa1a';
const COULEURS = ['#1a7a4a','#d4920a','#2da866','#f0aa1a','#0d4a2f','#e8a020','#45b37a','#ffcc55','#086b35','#c4800a'];

// Vérification que les données existent
if (typeof topGlobal !== 'undefined') {

    // 1. Graphique Top 10 produits globaux
    const ctxProduits = document.getElementById('chartProduits').getContext('2d');
    new Chart(ctxProduits, {
        type: 'bar',
        data: {
            labels: topGlobal.map(p => p[0]),
            datasets: [{
                label: 'Nombre d\'achats',
                data: topGlobal.map(p => p[1]),
                backgroundColor: COULEURS,
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => ` ${ctx.raw} achat${ctx.raw > 1 ? 's' : ''}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 },
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: { grid: { display: false } }
            }
        }
    });

    // 2. Graphique répartition par sexe
    const ctxSexe = document.getElementById('chartSexe').getContext('2d');
    new Chart(ctxSexe, {
        type: 'doughnut',
        data: {
            labels: ['Hommes', 'Femmes'],
            datasets: [{
                data: [hommes, femmes],
                backgroundColor: [VERT, OR_CLAIR],
                borderWidth: 3,
                borderColor: 'white'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 20, font: { size: 13, family: 'Nunito' } }
                },
                tooltip: {
                    callbacks: {
                        label: ctx => ` ${ctx.label}: ${ctx.raw} personne${ctx.raw > 1 ? 's' : ''}`
                    }
                }
            },
            cutout: '60%'
        }
    });

    // 3. Graphique produits par tranche d'âge (dynamique)
    const ctxAge = document.getElementById('chartAge').getContext('2d');
    let chartAge = null;

    function mettreAJourGrapheAge() {
        const tranche = document.getElementById('selectTranche').value;
        const donnees = topParAge[tranche] || [];

        const labels = donnees.map(d => d[0]);
        const valeurs = donnees.map(d => d[1]);

        if (chartAge) chartAge.destroy();

        if (labels.length === 0) {
            ctxAge.clearRect(0, 0, ctxAge.canvas.width, ctxAge.canvas.height);
            ctxAge.fillStyle = '#999';
            ctxAge.font = '16px Nunito';
            ctxAge.textAlign = 'center';
            ctxAge.fillText('Aucune donnée pour cette tranche d\'âge', ctxAge.canvas.width/2, 100);
            return;
        }

        chartAge = new Chart(ctxAge, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: `Top produits — ${tranche}`,
                    data: valeurs,
                    backgroundColor: COULEURS.slice(0, labels.length),
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => ` ${ctx.raw} achat${ctx.raw > 1 ? 's' : ''}`
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 },
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    y: { grid: { display: false } }
                }
            }
        });
    }

    // Initialiser avec la première tranche
    mettreAJourGrapheAge();

    // 4. Répartition par tranche d'âge
    const ctxAge2 = document.getElementById('chartAge2').getContext('2d');
    const tranchesLabels = Object.keys(repartitionAge);
    const tranchesValeurs = Object.values(repartitionAge);

    new Chart(ctxAge2, {
        type: 'pie',
        data: {
            labels: tranchesLabels,
            datasets: [{
                data: tranchesValeurs,
                backgroundColor: COULEURS,
                borderWidth: 3,
                borderColor: 'white'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 12, font: { size: 11, family: 'Nunito' } }
                },
                tooltip: {
                    callbacks: {
                        label: ctx => ` ${ctx.label}: ${ctx.raw} personne${ctx.raw > 1 ? 's' : ''}`
                    }
                }
            }
        }
    });

    // 5. Fourchette budgets
    const ctxBudgets = document.getElementById('chartBudgets').getContext('2d');
    new Chart(ctxBudgets, {
        type: 'bar',
        data: {
            labels: ['Budget minimum', 'Budget moyen', 'Budget maximum'],
            datasets: [{
                data: [budgetMin, budgetMoyen, budgetMax],
                backgroundColor: [OR, VERT, VERT_CLAIR],
                borderRadius: 10,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => ` ${ctx.raw.toLocaleString('fr-FR')} FCFA/mois`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: val => val.toLocaleString('fr-FR') + ' F'
                    },
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: { grid: { display: false } }
            }
        }
    });
}

// Simulateur de recommandation
function simulerBudget() {
    const budget = parseFloat(document.getElementById('sim-budget').value);
    const frequence = document.getElementById('sim-frequence').value;
    const foyer = parseInt(document.getElementById('sim-foyer').value) || 1;

    if (!budget || budget <= 0) {
        alert('Veuillez entrer un budget valide.');
        return;
    }

    fetch('/api/recommandation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget, frequence, taille_foyer: foyer })
    })
    .then(r => r.json())
    .then(data => {
        const div = document.getElementById('resultat-sim');
        div.classList.remove('hidden');
        div.innerHTML = `
            <div class="recommandation-carte ${data.couleur}">
                <h4 style="font-size: 1.1rem; margin-bottom: 0.5rem;">${data.icone} Budget ${data.niveau}</h4>
                <p style="font-size: 0.95rem; line-height: 1.6;">${data.conseil}</p>
                <div style="margin-top: 1rem; display: flex; gap: 2rem; flex-wrap: wrap;">
                    <div>
                        <small style="color: #666;">Budget mensuel total</small><br>
                        <strong style="font-size: 1.1rem;">${data.budget_mensuel_total.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                    <div>
                        <small style="color: #666;">Par personne / mois</small><br>
                        <strong style="font-size: 1.1rem;">${data.budget_par_personne.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                </div>
            </div>`;
    })
    .catch(() => alert('Erreur lors du calcul. Veuillez réessayer.'));
}
