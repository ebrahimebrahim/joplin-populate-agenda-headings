import joplin from 'api';
import { ToolbarButtonLocation } from 'api/types';
import { readSeeds, renderAgenda } from './agenda';

async function currentNoteBody(): Promise<string | undefined> {
	try {
		const body = await joplin.commands.execute('editor.execCommand', { name: 'getValue' });
		if (typeof body === 'string') return body;
	} catch {
		// Editors without CodeMirror's getValue can still use the saved Markdown.
	}
	const note = await joplin.workspace.selectedNote();
	return note?.body;
}

joplin.plugins.register({
	onStart: async function() {
		const dialogs = joplin.views.dialogs;
		const dialogHandle = await dialogs.create('chooseWeekDialog');
		await dialogs.setHtml(dialogHandle, '<agenda-week-picker></agenda-week-picker>');
		await dialogs.addScript(dialogHandle, 'weekPicker.js');
		await dialogs.setButtons(dialogHandle, [
			{ id: 'ok', title: 'Insert week' },
			{ id: 'cancel', title: 'Cancel' },
		]);

		await joplin.commands.register({
			name: 'seedAgenda',
			label: 'Pre-fill agenda template for a given week',
			iconName: 'fa fa-tasks',
			execute: async () => {
				const choice = await dialogs.open(dialogHandle);
				if (choice.id !== 'ok') return;

				const week = choice.formData?.agendaWeek;
				const start = new Date(week?.start);
				const end = new Date(week?.end);
				if (!(start <= end)) {
					await dialogs.showMessageBox('Choose a date to insert a week.');
					return;
				}
				const body = await currentNoteBody();
				if (body === undefined) return;
				let textToInsert: string;
				try {
					const seeds = readSeeds(body);
					textToInsert = renderAgenda(seeds, start, end);
				} catch (error) {
					await dialogs.showMessageBox(error.message);
					return;
				}
				await joplin.commands.execute('insertText', textToInsert);
			},
		});

		await joplin.views.toolbarButtons.create('seedAgenda', 'seedAgenda', ToolbarButtonLocation.EditorToolbar);
	},
});
