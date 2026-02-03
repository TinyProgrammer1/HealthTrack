// js/bmi.js

// Select form and result elements
const bmiForm = document.getElementById('bmi-form');
const bmiValueEl = document.querySelector('#bmi-result .bmi-value .value');
const bmiCategoryEl = document.querySelector('#bmi-result .bmi-category .category');
const bmiScaleSegments = document.querySelectorAll('.bmi-scale .scale-segment');

bmiForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const height = parseFloat(document.getElementById('height').value) / 100; // convert cm to m
    const weight = parseFloat(document.getElementById('weight').value);

    if (height > 0 && weight > 0) {
        const bmi = weight / (height * height);
        bmiValueEl.textContent = bmi.toFixed(1);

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

        bmiCategoryEl.textContent = category;

        // Highlight the corresponding BMI scale segment
        bmiScaleSegments.forEach(seg => seg.style.opacity = '0.3'); // dim all
        const activeSegment = document.querySelector(`.bmi-scale .${segmentClass}`);
        if (activeSegment) activeSegment.style.opacity = '1';
    } else {
        bmiValueEl.textContent = '--';
        bmiCategoryEl.textContent = 'Enter valid numbers';
        bmiScaleSegments.forEach(seg => seg.style.opacity = '0.3');
    }
});
