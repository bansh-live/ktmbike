
/* SECTION 08 — INTERACTIVE DNA SCANNER */

document.addEventListener("DOMContentLoaded", () => {

    const scanner = document.querySelector(".duke-dna");

    if (!scanner) return;

    const points = scanner.querySelectorAll(".dna-point");
    const title = scanner.querySelector("#dna-info-title");
    const description = scanner.querySelector("#dna-info-text");
    const progressFill = scanner.querySelector(".dna-progress-fill");
    const progressText = scanner.querySelector("#dna-progress-text");

    const selectedComponents = new Set();

    points.forEach((point) => {

        point.addEventListener("click", () => {

            points.forEach(item => item.classList.remove("active"));

            point.classList.add("active");

            title.innerHTML = point.dataset.title + "<span>.</span>";
            description.textContent = point.dataset.info;

            selectedComponents.add(point.dataset.title);

            const progress = (selectedComponents.size / points.length) * 100;

            progressFill.style.width = progress + "%";

            progressText.textContent =
                String(selectedComponents.size).padStart(2, "0") +
                " / " +
                String(points.length).padStart(2, "0");

        });

    });

});
