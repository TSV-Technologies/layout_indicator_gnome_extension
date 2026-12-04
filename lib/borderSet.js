import Clutter from 'gi://Clutter';
import St from 'gi://St';

import {addGlowEdges} from './glowEdges.js';

const FLASH_DELAY_MS = 600;
const FLASH_FADE_MS = 900;

export class BorderSet {
    constructor() {
        this._appearance = null;
        this._flashOnly = false;
    }

    setAppearance(appearance, flashOnly) {
        this._appearance = appearance;
        this._flashOnly = flashOnly;

        for (const widget of this._getWidgets()) {
            widget.remove_all_transitions();
            widget.opacity = flashOnly ? 0 : 255;
            this._applyAppearance(widget);
        }
    }

    flash() {
        if (!this._flashOnly)
            return;

        for (const widget of this._getWidgets()) {
            widget.remove_all_transitions();
            widget.opacity = 255;
            widget.ease({
                opacity: 0,
                delay: FLASH_DELAY_MS,
                duration: FLASH_FADE_MS,
                mode: Clutter.AnimationMode.EASE_OUT_QUAD,
            });
        }
    }

    _createWidget() {
        const widget = new St.Widget({
            layout_manager: new Clutter.BinLayout(),
            opacity: this._flashOnly ? 0 : 255,
        });
        this._applyAppearance(widget);
        return widget;
    }

    _applyAppearance(widget) {
        widget.destroy_all_children();
        widget.set_style(this._appearance?.style ?? null);

        if (this._appearance?.glow)
            addGlowEdges(widget, this._appearance.glow);
    }

    _getWidgets() {
        throw new Error('Not implemented');
    }
}
