function showCurrencyDialog() {
    return new Promise((resolve) => {
        // Remove existing dialog if any
        const existing = document.querySelector('.custom-dialog-overlay');
        if (existing) existing.remove();

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'custom-dialog-overlay';

        // Create dialog
        const dialogBox = document.createElement('div');
        dialogBox.className = 'custom-dialog-box';

        dialogBox.innerHTML = `
            <form id="currencyForm" action="/user/add-currency" method="POST">

                <div class="dialog-icon confirm">
                    <i class="fas fa-coins"></i>
                </div>

                <h3 class="dialog-title">Add Currency</h3>
                <p class="dialog-message">Enter amount (1–100)</p>

                <!-- Amount Box with + and - -->
                <div style="display:flex; align-items:center; justify-content:center; gap:12px; margin-top:15px;">

                    <button type="button" id="amountMinus"
                        style="
                            width:45px; height:45px;
                            border-radius:50%;
                            background: var(--primary-color);
                            border:2px solid var(--primary-color);
                            font-size:1.8em;
                            font-weight:bold;
                            color:#000;
                            cursor:pointer;
                            transition:0.3s;
                        ">
                        −
                    </button>

                    <input id="currencyInput"
                        name="amount"
                        type="number"
                        min="1"
                        max="100"
                        value="1"
                        style="
                            width:120px;
                            padding:12px;
                            background: rgba(212,160,23,0.1);
                            border:2px solid var(--primary-color);
                            border-radius:12px;
                            font-size:1.4em;
                            font-weight:bold;
                            color:#fff;
                            text-align:center;
                            outline:none;
                            pointer-events: none;
                        "
                        readonly
                    />

                    <button type="button" id="amountPlus"
                        style="
                            width:45px; height:45px;
                            border-radius:50%;
                            background: var(--primary-color);
                            border:2px solid var(--primary-color);
                            font-size:1.8em;
                            font-weight:bold;
                            color:#000;
                            cursor:pointer;
                            transition:0.3s;
                        ">
                        +
                    </button>

                </div>

                <p id="currencyError"
                    style="color:red; margin-top:8px; display:none; text-align:center;">
                    Please enter a valid amount (1–100)
                </p>

                <div class="dialog-buttons" style="margin-top:20px;">
                    <button type="button" class="dialog-btn dialog-btn-cancel">Cancel</button>
                    <button type="submit" class="dialog-btn dialog-btn-confirm">Add</button>
                </div>

            </form>
        `;

        overlay.appendChild(dialogBox);
        document.body.appendChild(overlay);

        // Animate in
        setTimeout(() => overlay.classList.add('active'), 10);

        // Select elements
        const input = dialogBox.querySelector('#currencyInput');
        const form = dialogBox.querySelector('#currencyForm');
        const error = dialogBox.querySelector('#currencyError');
        const cancelBtn = dialogBox.querySelector('.dialog-btn-cancel');
        const minusBtn = dialogBox.querySelector('#amountMinus');
        const plusBtn = dialogBox.querySelector('#amountPlus');

        // MINUS button
        minusBtn.addEventListener('click', () => {
            let val = Number(input.value);
            if (val > 1) input.value = val - 1;
        });

        // PLUS button
        plusBtn.addEventListener('click', () => {
            let val = Number(input.value);
            if (val < 100) input.value = val + 1;
            else input.value = 100;
        });

        // SUBMIT the form (browser will redirect)
        form.addEventListener('submit', (e) => {
            let amount = Number(input.value);
            if (amount < 1 || amount > 100) {
                e.preventDefault();
                error.style.display = 'block';
                return;
            }

            // Close dialog visually
            overlay.classList.remove('active');

            setTimeout(() => {
                resolve(amount);
                // natural form submit happens
            }, 200);
        });

        // Cancel button
        cancelBtn.addEventListener('click', () => {
            overlay.classList.remove('active');
            setTimeout(() => {
                overlay.remove();
                resolve(null);
            }, 300);
        });

        // Click outside to close
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.remove();
                resolve(null);
            }
        });
    });
}
