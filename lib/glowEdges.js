import Clutter from 'gi://Clutter';
import St from 'gi://St';

const {START, END, FILL} = Clutter.ActorAlign;

// Each edge is a gradient strip from the layout color at the edge to transparent.
const EDGES = {
    top: {x_align: FILL, y_align: START, size: 'height', direction: 'vertical', fromEdge: true},
    bottom: {x_align: FILL, y_align: END, size: 'height', direction: 'vertical', fromEdge: false},
    left: {x_align: START, y_align: FILL, size: 'width', direction: 'horizontal', fromEdge: true},
    right: {x_align: END, y_align: FILL, size: 'width', direction: 'horizontal', fromEdge: false},
};

// Fading to the same color with zero alpha avoids a dark fringe in the middle of the gradient.
function transparentOf(color) {
    const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map(Number);
    return `rgba(${r}, ${g}, ${b}, 0)`;
}

export function addGlowEdges(widget, {sides, width, color}) {
    const transparent = transparentOf(color);

    for (const side of sides) {
        const {x_align, y_align, size, direction, fromEdge} = EDGES[side];
        const [start, end] = fromEdge ? [color, transparent] : [transparent, color];

        // Without expand, BinLayout centers a child at its minimum size instead of aligning it.
        widget.add_child(new St.Widget({
            x_expand: true,
            y_expand: true,
            x_align,
            y_align,
            style: `${size}: ${width}px; background-gradient-direction: ${direction}; ` +
                `background-gradient-start: ${start}; background-gradient-end: ${end};`,
        }));
    }
}
