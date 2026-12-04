import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {BorderSet} from './borderSet.js';

export class MonitorBorders extends BorderSet {
    constructor(useWorkArea) {
        super();
        this._useWorkArea = useWorkArea;
        this._widgets = [];

        Main.layoutManager.connectObject('monitors-changed', () => this._createWidgets(), this);
        if (useWorkArea)
            global.display.connectObject('workareas-changed', () => this._createWidgets(), this);

        this._createWidgets();
    }

    destroy() {
        Main.layoutManager.disconnectObject(this);
        global.display.disconnectObject(this);
        this._destroyWidgets();
    }

    _getWidgets() {
        return this._widgets;
    }

    _createWidgets() {
        this._destroyWidgets();

        // The work area border is drawn on the wallpaper, below all windows.
        const parent = this._useWorkArea ? Main.layoutManager._backgroundGroup : Main.uiGroup;

        Main.layoutManager.monitors.forEach((monitor, index) => {
            const {x, y, width, height} = this._useWorkArea
                ? Main.layoutManager.getWorkAreaForMonitor(index)
                : monitor;

            const widget = this._createWidget();
            widget.set_position(x, y);
            widget.set_size(width, height);
            parent.add_child(widget);
            this._widgets.push(widget);
        });
    }

    _destroyWidgets() {
        for (const widget of this._widgets)
            widget.destroy();
        this._widgets = [];
    }
}
