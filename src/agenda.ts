const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
type SeedGroups = Map<string, string[]>;

function* markdownLines(body: string): Iterable<string> {
	let fence = '';
	for (const line of body.split(/\r?\n/)) {
		const delimiter = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
		if (fence) {
			if (delimiter && delimiter[1].startsWith(fence) && !delimiter[2].trim()) {
				fence = '';
			}
		} else if (delimiter && (delimiter[1][0] === '~' || !delimiter[2].includes('`'))) {
			fence = delimiter[1];
		} else {
			yield line;
		}
	}
}

export function readSeeds(body: string): SeedGroups {
	const groups: SeedGroups = new Map();
	for (const name of ['Daily', 'Weekdays', 'Weekends', ...dayNames]) {
		groups.set(name, []);
	}

	let state: 'before' | 'inside' | 'after' = 'before';
	let tasks: string[] | undefined;
	for (const line of markdownLines(body)) {
		const marker = /^ {0,3}<!-- agenda-seeds:(start|end) -->[ \t]*$/.exec(line);
		if (marker) {
			if (marker[1] === 'start') {
				if (state !== 'before') {
					throw new Error('The note contains more than one agenda-seeds:start marker. Use one template per note.');
				}
				state = 'inside';
			} else {
				if (state !== 'inside') {
					throw new Error('An agenda-seeds:end marker has no matching start marker.');
				}
				state = 'after';
			}
			continue;
		}
		if (state !== 'inside') continue;

		const heading = /^ {0,3}(#{1,6})(?:[ \t]+(.*)|$)/.exec(line);
		if (heading) {
			const name = (heading[2] || '').replace(/[ \t]+#+[ \t]*$/, '').trim();
			tasks = heading[1] === '##' ? groups.get(name) : undefined;
			continue;
		}

		const bullet = /^-[ \t]+(\S.*)$/.exec(line);
		if (tasks && bullet && !/^\[[ xX]\](?:\s|$)/.test(bullet[1])) {
			tasks.push(bullet[1]);
		}
	}
	if (state === 'inside') {
		throw new Error('The agenda template is missing its <!-- agenda-seeds:end --> marker.');
	}
	return groups;
}

export function renderAgenda(groups: SeedGroups, start: Date, end: Date): string {
	const sections: string[] = [];
	for (const date = new Date(end); date >= start; date.setDate(date.getDate() - 1)) {
		const weekday = date.getDay();
		const tasks = [
			...groups.get('Daily'),
			...groups.get(weekday === 0 || weekday === 6 ? 'Weekends' : 'Weekdays'),
			...groups.get(dayNames[weekday]),
		];
		if (tasks.length === 0) tasks.push('add some tasks');
		const lines = tasks.map(task => `- [ ] ${task}`);
		sections.push([`**${date.toDateString()}**`, ...lines].join('\n'));
	}
	return sections.join('\n\n') + '\n';
}
