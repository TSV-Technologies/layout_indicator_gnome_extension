import GObject from 'gi://GObject';
import Meta from 'gi://Meta';

import {BorderSet} from './borderSet.js';

const BORDERED_WINDOW_TYPES = [Meta.WindowType.NORMAL, Meta.WindowType.DIALOG];

function shouldHaveBorder(window) {
    return BORDERED_WINDOW_TYPES.includes(window.get_window_type()) && !window.is_skip_taskbar();
}

export class WindowBorders extends BorderSet {
    constructor(activeWindowOnly) {
        super();
        this._widgets = new Map();

        global.display.connectObject('restacked', () => this._restack(), this);

        if (activeWindowOnly) {
            global.display.connectObject('notify::focus-window', () => this._showOnFocusWindow(), this);
            this._showOnFocusWindow();
        } else {
            global.window_manager.connectObject('map', (_wm, actor) => this._add(actor.meta_window), this);
            for (const actor of global.get_window_actors())
                this._add(actor.meta_window);
        }
    }

    destroy() {
        global.display.disconnectObject(this);
        global.window_manager.disconnectObject(this);

        for (const window of this._widgets.keys())
            this._remove(window);
    }

    _getWidgets() {
        return this._widgets.values();
    }

    _showOnFocusWindow() {
        const focusWindow = global.display.focus_window;

        for (const window of this._widgets.keys()) {
            if (window !== focusWindow)
                this._remove(window);
        }

        if (focusWindow)
            this._add(focusWindow);
    }

    _add(window) {
        if (this._widgets.has(window) || !shouldHaveBorder(window))
            return;

        const widget = this._createWidget();
        global.window_group.add_child(widget);

        // Hidden together with the window: minimized or on another workspace.
        window.get_compositor_private().bind_property('visible', widget, 'visible', GObject.BindingFlags.SYNC_CREATE);

        const updateGeometry = () => {
            const {x, y, width, height} = window.get_frame_rect();
            widget.set_position(x, y);
            widget.set_size(width, height);
        };

        // Desktop icon windows on Wayland are marked as such only after they appear.
        const removeIfNotBordered = () => {
            if (!shouldHaveBorder(window))
                this._remove(window);
        };

        window.connectObject(
            'position-changed', updateGeometry,
            'size-changed', updateGeometry,
            'notify::skip-taskbar', removeIfNotBordered,
            'notify::window-type', removeIfNotBordered,
            'unmanaged', () => this._remove(window),
            this);

        this._widgets.set(window, widget);
        updateGeometry();
        this._restack();
    }

    _remove(window) {
        window.disconnectObject(this);
        this._widgets.get(window).destroy();
        this._widgets.delete(window);
    }

    _restack() {
        for (const [window, widget] of this._widgets) {
            const actor = window.get_compositor_private();
            if (actor.get_parent() === global.window_group)
                global.window_group.set_child_above_sibling(widget, actor);
        }
    }
}
