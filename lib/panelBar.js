import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

// Color the gradient fades to at the panel edges, matches the default top bar.
const PANEL_EDGE_COLOR = 'black';

function gradientStyle(start, end) {
    return `background-gradient-direction: horizontal; background-gradient-start: ${start}; background-gradient-end: ${end};`;
}

export class PanelBar {
    constructor() {
        this._originalStyle = Main.panel.get_style();
        this._backdrop = null;
    }

    update(settings, style) {
        if (!settings.get_boolean('enable-panel-bar')) {
            this._reset();
            return;
        }

        const color = style.panelColor;

        switch (settings.get_string('panel-style')) {
        case 'solid':
            this._fill(`background-color: ${color};`, `background-color: ${color};`);
            break;
        case 'gradient':
            this._fill(gradientStyle(PANEL_EDGE_COLOR, color), gradientStyle(color, PANEL_EDGE_COLOR));
            break;
        default:
            this._destroyBackdrop();
            this._setPanelStyle(`box-shadow: inset 0 -${settings.get_int('panel-bar-width')}px 0 0 ${color};`);
        }
    }

    destroy() {
        this._reset();
        this._originalStyle = null;
    }

    _reset() {
        this._destroyBackdrop();
        Main.panel.set_style(this._originalStyle);
    }

    _setPanelStyle(style) {
        Main.panel.set_style(this._originalStyle ? `${this._originalStyle} ${style}` : style);
    }

    // The panel background is made transparent and a two-halves backdrop is drawn below it,
    // because St gradients have only two color stops.
    _fill(leftStyle, rightStyle) {
        if (!this._backdrop)
            this._createBackdrop();

        const [left, right] = this._backdrop.get_children();
        left.set_style(leftStyle);
        right.set_style(rightStyle);
        this._setPanelStyle('background-color: transparent;');
    }

    _createBackdrop() {
        const {panelBox, uiGroup} = Main.layoutManager;

        this._backdrop = new St.BoxLayout({
            constraints: new Clutter.BindConstraint({source: panelBox, coordinate: Clutter.BindCoordinate.ALL}),
            opacity: Main.overview.visible ? 0 : 255,
        });
        this._backdrop.add_child(new St.Widget({x_expand: true}));
        this._backdrop.add_child(new St.Widget({x_expand: true}));
        uiGroup.insert_child_below(this._backdrop, panelBox);

        // Hidden in fullscreen together with the panel, and in the overview where the panel is transparent.
        panelBox.bind_property('visible', this._backdrop, 'visible', GObject.BindingFlags.SYNC_CREATE);
        Main.overview.connectObject(
            'showing', () => this._backdrop.ease({opacity: 0, duration: 250}),
            'hiding', () => this._backdrop.ease({opacity: 255, duration: 250}),
            this);
    }

    _destroyBackdrop() {
        if (!this._backdrop)
            return;

        Main.overview.disconnectObject(this);
        this._backdrop.destroy();
        this._backdrop = null;
    }
}
