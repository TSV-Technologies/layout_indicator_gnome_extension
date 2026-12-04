import {MonitorBorders} from './monitorBorders.js';
import {WindowBorders} from './windowBorders.js';

const SIDES = ['top', 'right', 'bottom', 'left'];
const WINDOW_AREAS = new Set(['active-window', 'all-windows']);

function buildAppearance(settings, color, rounded) {
    const width = settings.get_int('screen-border-width');
    const enabledSides = SIDES.filter(side => settings.get_boolean(`border-${side}`));
    if (enabledSides.length === 0)
        return null;

    if (settings.get_boolean('border-glow'))
        return {style: null, glow: {sides: enabledSides, width, color}};

    const sideWidths = SIDES.map(side => `border-${side}-width: ${enabledSides.includes(side) ? width : 0}px;`);
    const radius = rounded ? ' border-radius: 12px;' : '';
    return {style: `${sideWidths.join(' ')} border-style: solid; border-color: ${color};${radius}`, glow: null};
}

function createBorders(area) {
    switch (area) {
    case 'workarea':
        return new MonitorBorders(true);
    case 'active-window':
        return new WindowBorders(true);
    case 'all-windows':
        return new WindowBorders(false);
    default:
        return new MonitorBorders(false);
    }
}

export class ScreenBorders {
    constructor() {
        this._area = null;
        this._borders = null;
    }

    update(settings, style) {
        const area = settings.get_string('border-area');
        const appearance = settings.get_boolean('enable-screen-border')
            ? buildAppearance(settings, style.borderColor, WINDOW_AREAS.has(area))
            : null;

        if (!appearance) {
            this._clear();
            return;
        }

        if (area !== this._area) {
            this._clear();
            this._area = area;
            this._borders = createBorders(area);
        }

        this._borders.setAppearance(appearance, settings.get_boolean('border-flash'));
    }

    flash() {
        this._borders?.flash();
    }

    destroy() {
        this._clear();
    }

    _clear() {
        this._borders?.destroy();
        this._borders = null;
        this._area = null;
    }
}
