# Joplin plugin: Populate agenda

This is a Joplin plugin that populates date headings and pre-fills agenda items to set up an agenda for the week. It's pretty specific to my personal workflow.

## Insert a week

Place the cursor where the agenda should go and click **Pre-fill agenda template for a given week** in the editor toolbar. Pick any date in the week you want. The picker opens on the upcoming Monday, or today if it is Monday.

Check **Include weekend** to extend the displayed range through Sunday. Click **Insert week** to add the dates from newest to oldest. **Cancel** or **Escape** closes the picker.

![Choosing a week and inserting tasks in Joplin](preview.gif)

## Recurring tasks

Copy this example block into your agenda note and edit the bullets. Put one task on each `- ` line. The plugin adds the checkboxes when it inserts the week.

```markdown
<!-- agenda-seeds:start -->
## Daily
- Check my calendar
- Do a thing that has to be done every day

## Weekdays
- Send out daily newsletter

## Wednesday
- Check the status of thing

## Weekends
- Do a thing that needs to be done on Sat and Sun
<!-- agenda-seeds:end -->
```

Use one pair of markers, each on its own line. Inside the block, use level-two headings (`##`) with the group names below. All groups are optional.

## Installing

To install the plugin, download the jpl file from _Releases_ and add it to Joplin manually using the instructions [here](https://joplinapp.org/plugins/#installing-a-plugin).

## Code

The toolbar command lives in `src/index.ts`. The calendar picker is in `src/weekPicker.js`, and `src/agenda.ts` reads the seed groups and generates the Markdown.

When developing and ready to release a new version, update the version number in `manifest.json`, add the built `jpl` file from the `publish/` directory as a new release, and associate a new git tag to the relevant commit.

## Building the plugin

Webpack writes the compiled plugin to `dist/` and the installable `.jpl` archive to `publish/`.

To build the plugin, simply run `npm run dist`.

The project is setup to use TypeScript, although you can change the configuration to use plain JavaScript.

## Updating the plugin framework

To update the plugin framework, run `npm run update`.

In general this command tries to do the right thing - in particular it's going to merge the changes in package.json and .gitignore instead of overwriting. It will also leave "/src" as well as README.md untouched.

The file that may cause problem is "webpack.config.js" because it's going to be overwritten. For that reason, if you want to change it, consider creating a separate JavaScript file and include it in webpack.config.js. That way, when you update, you only have to restore the line that include your file.
