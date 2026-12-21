const calendar = document.querySelector("[data-calendar]");
const bookingForm = document.querySelector("[data-booking-form]");

const compactNavigation = window.matchMedia("(max-width: 760px)");

document.querySelectorAll(".nav-dropdown").forEach((dropdown) => {
	const storeLink = dropdown.querySelector(".nav-dropdown-trigger > a");

	dropdown.addEventListener("pointerenter", () => {
		dropdown.classList.remove("is-dismissed");
		storeLink.setAttribute("aria-expanded", "true");
	});

	dropdown.addEventListener("pointerleave", () => {
		if (!dropdown.classList.contains("is-open")) {
			storeLink.setAttribute("aria-expanded", "false");
		}
	});

	dropdown.addEventListener("focusin", () => {
		dropdown.classList.remove("is-dismissed");
		storeLink.setAttribute("aria-expanded", "true");
	});

	dropdown.addEventListener("focusout", (event) => {
		if (!dropdown.contains(event.relatedTarget) && !dropdown.classList.contains("is-open")) {
			storeLink.setAttribute("aria-expanded", "false");
		}
	});

	storeLink.addEventListener("click", (event) => {
		if (!compactNavigation.matches || dropdown.classList.contains("is-open")) {
			return;
		}

		event.preventDefault();
		dropdown.classList.remove("is-dismissed");
		dropdown.classList.add("is-open");
		storeLink.setAttribute("aria-expanded", "true");
	});

	dropdown.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			dropdown.classList.remove("is-open");
			dropdown.classList.add("is-dismissed");
			storeLink.setAttribute("aria-expanded", "false");
			dropdown.nextElementSibling?.querySelector("a")?.focus();
		}
	});
});

if (bookingForm) {
	bookingForm.addEventListener("submit", (event) => {
		event.preventDefault();

		const fields = new FormData(bookingForm);
		const name = fields.get("name").toString().trim();
		const subject = `Event booking inquiry — ${name}`;
		const body = [
			`Name: ${name}`,
			`Email: ${fields.get("email").toString().trim()}`,
			`Event or venue: ${fields.get("event").toString().trim() || "Not provided"}`,
			`Preferred date: ${fields.get("date").toString() || "Not provided"}`,
			`Location: ${fields.get("location").toString().trim() || "Not provided"}`,
			"",
			fields.get("message").toString().trim(),
		].join("\n");

		window.location.href = `mailto:omtanke.live@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
	});
}

if (calendar) {
	const yearLabel = calendar.querySelector("[data-calendar-year]");
	const daysContainer = calendar.querySelector("[data-calendar-days]");
	const message = calendar.querySelector("[data-calendar-message]");
	const currentDate = new Date();
	let visibleYear = currentDate.getFullYear();
	const dateFormatter = new Intl.DateTimeFormat("en", {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric",
	});

	function renderCalendar() {
		const firstDayOffset = new Date(visibleYear, 0, 1).getDay();
		const daysInYear = (Date.UTC(visibleYear + 1, 0, 1) - Date.UTC(visibleYear, 0, 1)) / 86400000;
		const weekCount = Math.ceil((firstDayOffset + daysInYear) / 7);
		const fragment = document.createDocumentFragment();

		yearLabel.textContent = String(visibleYear);

		for (let index = 0; index < weekCount * 7; index += 1) {
			const dayOffset = index - firstDayOffset;
			if (dayOffset < 0 || dayOffset >= daysInYear) {
				const emptyDay = document.createElement("span");
				emptyDay.className = "calendar-empty";
				emptyDay.setAttribute("aria-hidden", "true");
				fragment.append(emptyDay);
				continue;
			}

			const date = new Date(visibleYear, 0, dayOffset + 1);
			const dayButton = document.createElement("button");
			dayButton.type = "button";
			dayButton.textContent = String(date.getDate());
			dayButton.dataset.month = String(date.getMonth());
			dayButton.setAttribute("aria-label", dateFormatter.format(date));
			dayButton.setAttribute("aria-pressed", "false");

			if (date.toDateString() === currentDate.toDateString()) {
				dayButton.setAttribute("aria-current", "date");
			}

			dayButton.addEventListener("click", () => {
				daysContainer.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
				dayButton.setAttribute("aria-pressed", "true");
				message.textContent = `No events announced for ${dateFormatter.format(date)}. Check back soon.`;
			});

			fragment.append(dayButton);
		}

		daysContainer.replaceChildren(fragment);
	}

	calendar.querySelector("[data-calendar-previous]").addEventListener("click", () => {
		visibleYear -= 1;
		renderCalendar();
	});

	calendar.querySelector("[data-calendar-next]").addEventListener("click", () => {
		visibleYear += 1;
		renderCalendar();
	});

	renderCalendar();
}
