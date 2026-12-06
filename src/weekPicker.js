function calendarWeek(selected, includeWeekend) {
	if (!selected) return null;

	// The date field supplies UTC calendar components. Do week arithmetic in local time.
	const start = new Date();
	start.setHours(12, 0, 0, 0);
	start.setFullYear(selected.getUTCFullYear(), selected.getUTCMonth(), selected.getUTCDate());
	start.setDate(start.getDate() - (start.getDay() + 6) % 7);
	const end = new Date(start);
	end.setDate(end.getDate() + (includeWeekend ? 6 : 4));
	return start <= end ? { start, end } : null;
}

customElements.define('agenda-week-picker', class extends HTMLElement {
	connectedCallback() {
		this.innerHTML = `
			<form name="agendaWeek">
				<p><label>Week containing <input type="date" name="date" required></label></p>
				<p><label><input type="checkbox" name="includeWeekend"> Include weekend</label></p>
				<output aria-live="polite"></output>
				<input type="hidden" name="start">
				<input type="hidden" name="end">
			</form>`;

		const form = this.querySelector('form');
		const fields = form.elements;
		const range = form.querySelector('output');
		const format = new Intl.DateTimeFormat(undefined, {
			weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
		});

		const upcoming = new Date();
		upcoming.setDate(upcoming.getDate() + (8 - upcoming.getDay()) % 7);
		fields.date.valueAsDate = new Date(Date.UTC(upcoming.getFullYear(), upcoming.getMonth(), upcoming.getDate()));

		function updateRange() {
			const week = calendarWeek(fields.date.valueAsDate, fields.includeWeekend.checked);
			if (week) {
				fields.start.value = week.start.toISOString();
				fields.end.value = week.end.toISOString();
				range.textContent = format.formatRange(week.start, week.end);
			} else {
				fields.start.value = '';
				fields.end.value = '';
				range.textContent = 'Choose a date to see the week.';
			}
		}

		form.addEventListener('input', updateRange);
		updateRange();
	}
});
