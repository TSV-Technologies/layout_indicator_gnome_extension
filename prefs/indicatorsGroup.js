import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

const BORDER_AREAS = [
    {id: 'display', title: 'Entire Display'},
    {id: 'workarea', title: 'Desktop Work Area'},
    {id: 'active-window', title: 'Active Window'},
    {id: 'all-windows', title: 'All Visible Windows'},
];

const PANEL_STYLES = [
    {id: 'line', title: 'Line Along the Bottom'},
    {id: 'solid', title: 'Solid Color'},
    {id: 'gradient', title: 'Gradient From the Center'},
];

const BORDER_SIDES = [
    {key: 'border-top', title: 'Top'},
    {key: 'border-bottom', title: 'Bottom'},
    {key: 'border-left', title: 'Left'},
    {key: 'border-right', title: 'Right'},
];

function bindSwitch(settings, key, row) {
    settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
    return row;
}

function bindSensitive(settings, key, row) {
    settings.bind(key, row, 'sensitive', Gio.SettingsBindFlags.GET);
    return row;
}

function createWidthRow(settings, key, title, subtitle, upper) {
    const row = new Adw.SpinRow({
        title,
        subtitle,
        adjustment: new Gtk.Adjustment({lower: 1, upper, step_increment: 1}),
    });
    settings.bind(key, row, 'value', Gio.SettingsBindFlags.DEFAULT);
    return row;
}

function createChoiceRow(settings, key, choices, title, subtitle) {
    const row = new Adw.ComboRow({
        title,
        subtitle,
        model: Gtk.StringList.new(choices.map(choice => choice.title)),
    });
    row.selected = Math.max(0, choices.findIndex(choice => choice.id === settings.get_string(key)));

    row.connect('notify::selected', () => {
        settings.set_string(key, choices[row.selected].id);
    });

    return row;
}

function describeBorderSides(enabledSides) {
    if (enabledSides.length === BORDER_SIDES.length)
        return 'All sides';
    if (enabledSides.length === 0)
        return 'None selected';
    return enabledSides.map(side => side.title).join(' + ');
}

function createBorderSidesRow(settings) {
    const expander = new Adw.ExpanderRow({title: 'Screen Border Sides', expanded: true});
    const allSidesRow = new Adw.SwitchRow({title: 'All Sides', subtitle: 'Toggle all four edges at once'});
    expander.add_row(allSidesRow);

    const getEnabledSides = () => BORDER_SIDES.filter(side => settings.get_boolean(side.key));

    const syncAllSidesRow = () => {
        const enabledSides = getEnabledSides();
        allSidesRow.active = enabledSides.length === BORDER_SIDES.length;
        expander.subtitle = describeBorderSides(enabledSides);
    };

    for (const side of BORDER_SIDES) {
        const row = bindSwitch(settings, side.key, new Adw.SwitchRow({title: side.title}));
        row.connect('notify::active', syncAllSidesRow);
        expander.add_row(row);
    }

    allSidesRow.connect('notify::active', () => {
        const active = allSidesRow.active;
        if (active === (getEnabledSides().length === BORDER_SIDES.length))
            return;

        for (const side of BORDER_SIDES)
            settings.set_boolean(side.key, active);
    });

    syncAllSidesRow();
    return expander;
}

function addScreenBorderRows(settings, group) {
    group.add(bindSwitch(settings, 'enable-screen-border', new Adw.SwitchRow({
        title: 'Screen Border',
        subtitle: 'Show a colored border around displays, the work area or windows',
    })));

    const rows = [
        createChoiceRow(settings, 'border-area', BORDER_AREAS, 'Border Area', 'Where the border is drawn'),
        bindSwitch(settings, 'border-glow', new Adw.SwitchRow({
            title: 'Soft Glow',
            subtitle: 'Fade from the layout color at the edge to transparent instead of a solid border',
        })),
        bindSwitch(settings, 'border-flash', new Adw.SwitchRow({
            title: 'Flash on Switch',
            subtitle: 'Show the border for a moment after a layout switch, then fade it out',
        })),
        createBorderSidesRow(settings),
        createWidthRow(settings, 'screen-border-width', 'Screen Border Width (px)', 'Thickness of the border or glow', 15),
    ];

    for (const row of rows)
        group.add(bindSensitive(settings, 'enable-screen-border', row));
}

function addTopBarRows(settings, group) {
    group.add(bindSwitch(settings, 'enable-panel-bar', new Adw.SwitchRow({
        title: 'Top Bar',
        subtitle: 'Color the top bar with the layout color',
    })));

    const rows = [
        createChoiceRow(settings, 'panel-style', PANEL_STYLES, 'Top Bar Style', 'Uses the Top Bar Color of each layout'),
        createWidthRow(settings, 'panel-bar-width', 'Top Bar Line Width (px)', 'Thickness of the line in the Line style', 10),
    ];

    for (const row of rows)
        group.add(bindSensitive(settings, 'enable-panel-bar', row));
}

export function createIndicatorsGroup(settings) {
    const group = new Adw.PreferencesGroup({
        title: 'Visual Indicators',
        description: 'Enable or disable indicator types and adjust their look',
    });

    addScreenBorderRows(settings, group);
    addTopBarRows(settings, group);

    group.add(bindSwitch(settings, 'enable-accent-color', new Adw.SwitchRow({
        title: 'System Accent Color',
        subtitle: 'Switch the GNOME accent color per layout',
    })));

    return group;
}
