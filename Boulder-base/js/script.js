
// OpenBeta API
const apiUrl = "https://api.openbeta.io";

const query = `
    query {
        areas(
            filter: {
                area_name: { match: "Fontainebleau" }
                leaf_status: { isLeaf: true }
            }
            limit: 20
        ) {
            area_name
            climbs {
                name
                grades {
                    french
                    vscale
                }
                type {
                    bouldering
                }
            }
        }
    }
`;

// Haetaan boulderointireittien tiedot
async function getClimbingData() {
    const container = document.getElementById("route-data");

    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ query: query })
        });

        if (!response.ok) {
            throw new Error("Tietojen hakeminen epäonnistui.");
        }

        const result = await response.json();

        if (result.errors) {
            throw new Error(result.errors[0].message);
        }

        const areas = result.data.areas || [];

        // Kerätään boulderointireitit kaikilta alueilta
        const routes = areas.flatMap(area =>
            (area.climbs || [])
                .filter(climb => climb.type && climb.type.bouldering)
                .map(climb => ({
                    ...climb,
                    areaName: area.area_name
                }))
        );

        if (routes.length === 0) {
            container.innerHTML = `
                <div class="col-12">
                    <p>Boulderointireittejä ei löytynyt.</p>
                </div>
            `;
            return;
        }

        // Näytetään enintään 12 reittiä
        container.innerHTML = routes.slice(0, 12).map(route => {
            const grade = route.grades.french || route.grades.vscale || "Ei ilmoitettu";

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="info-card route-card">
                        <p class="section-label">${route.areaName}</p>
                        <h3>${route.name}</h3>
                        <p>VAIKEUSASTE:</p>
                        <div class="route-grade">${grade}</div>
                    </div>
                </div>
            `;
        }).join("");

    } catch (error) {
        console.error("Virhe:", error);

        container.innerHTML = `
            <div class="col-12">
                <p>Tietojen hakeminen epäonnistui.
                Yritä myöhemmin uudelleen.</p>
            </div>
        `;
    }
}

// Käynnistetään haku
getClimbingData();
