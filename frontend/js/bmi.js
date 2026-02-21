// js/bmi.js - Safe version with duplicate protection
if (typeof window.bmiJsLoaded !== 'undefined') {
    console.log('bmi.js already loaded, skipping');
} else {
    window.bmiJsLoaded = true;

    // Your existing bmi.js code here
    document.addEventListener('DOMContentLoaded', function() {
        const bmiForm = document.getElementById('bmi-form');
        if (!bmiForm) return;

        console.log('BMI Calculator Initialized');

        const bmiValueEl = document.querySelector('#bmi-result .bmi-value .value');
        const bmiCategoryEl = document.querySelector('#bmi-result .bmi-category .category');
        const bmiScaleSegments = document.querySelectorAll('.bmi-scale .scale-segment');

        bmiForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const height = parseFloat(document.getElementById('height').value) / 100;
            const weight = parseFloat(document.getElementById('weight').value);

            if (height > 0 && weight > 0) {
                const bmi = weight / (height * height);
                if (bmiValueEl) bmiValueEl.textContent = bmi.toFixed(1);

                let category = '';
                let segmentClass = '';

                if (bmi < 18.5) {
                    category = 'Underweight';
                    segmentClass = 'underweight';
                } else if (bmi < 25) {
                    category = 'Normal';
                    segmentClass = 'normal';
                } else if (bmi < 30) {
                    category = 'Overweight';
                    segmentClass = 'overweight';
                } else {
                    category = 'Obese';
                    segmentClass = 'obese';
                }

                if (bmiCategoryEl) bmiCategoryEl.textContent = category;

                bmiScaleSegments.forEach(seg => seg.style.opacity = '0.3');
                const activeSegment = document.querySelector(`.bmi-scale .${segmentClass}`);
                if (activeSegment) activeSegment.style.opacity = '1';
            } else {
                if (bmiValueEl) bmiValueEl.textContent = '--';
                if (bmiCategoryEl) bmiCategoryEl.textContent = 'Enter valid numbers';
                bmiScaleSegments.forEach(seg => seg.style.opacity = '0.3');
            }
        });
    });
}