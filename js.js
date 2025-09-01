document.addEventListener('DOMContentLoaded', () => {
    
    // === MOBIL MENÜ KEZELÉSE ===
    const menuButton = document.getElementById('menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    // Kattintásra megjeleníti/elrejti a menüt
    menuButton.addEventListener('click', () => {
        const isVisible = mobileMenu.style.display === 'block';
        mobileMenu.style.display = isVisible ? 'none' : 'block';
    });

    // Kattintás a menü linkekre bezárja a mobil menüt
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.style.display = 'none';
        });
    });

    // === AJÁNLATKÉRŐ ŰRLAP KEZELÉSE ===
    const quoteForm = document.getElementById('quote-form');
    const formMessage = document.getElementById('form-message');

    quoteForm.addEventListener('submit', async (e) => {
        // Megakadályozza az oldal újratöltését
        e.preventDefault();

        // Jelenlegi gomb szöveg mentése és betöltés állapot beállítása
        const submitButton = quoteForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        submitButton.textContent = 'Küldés...';
        submitButton.disabled = true;

        // Visszajelző üzenet alaphelyzetbe állítása
        formMessage.textContent = '';
        formMessage.style.color = '';

        // Űrlap adatok összegyűjtése egy objektumba
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            service: document.getElementById('service').value,
            message: document.getElementById('message').value.trim()
        };
        
        try {
            // Adatok elküldése a backend szervernek a fetch API segítségével
            // MÓDOSÍTVA: A fix URL helyett relatív útvonalat használunk.
            // Így bármilyen domainről is fut az oldal, mindig a saját backendjéhez fog fordulni.
            const response = await fetch('/send-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            // A szerver válaszának feldolgozása
            const result = await response.json();

            if (response.ok) { // Sikeres küldés (státusz kód: 2xx)
                formMessage.textContent = 'Köszönjük! Az üzenetet sikeresen elküldtük.';
                formMessage.style.color = '#22c55e'; // zöld
                quoteForm.reset();
            } else { // Hiba a szerver oldalon (státusz kód: 4xx, 5xx)
                formMessage.textContent = result.message || 'Hiba történt a küldés során.';
                formMessage.style.color = '#ef4444'; // piros
            }

        } catch (error) { // Hálózati vagy egyéb hiba
            console.error('Hiba a kérés küldésekor:', error);
            formMessage.textContent = 'Hálózati hiba. Kérjük, próbálja újra később.';
            formMessage.style.color = '#ef4444'; // piros
        } finally {
            // Gomb visszaállítása eredeti állapotba a kérés lefutása után
            submitButton.textContent = originalButtonText;
            submitButton.disabled = false;
        }
    });
});


