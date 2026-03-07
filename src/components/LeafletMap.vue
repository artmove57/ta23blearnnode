<script setup>
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { onMounted, onBeforeUnmount, useId, watch } from 'vue';

const props = defineProps({
    center: { type: Array, required: true },
    zoom: { type: Number, default: 13 },
    markers: { type: Array, default: () => [] },
    polygon: { type: Array, default: () => [] },
});

let id = 'map-' + useId();
let map;
let markerLayer = null;
let polygonLayer = null;

function renderOverlays() {
    if (!map) return;

    if (markerLayer) {
        markerLayer.remove();
    }
    if (props.markers && props.markers.length) {
        markerLayer = L.layerGroup(
            props.markers.map((marker) => L.marker(marker.latlng).bindPopup(marker.label || ''))
        ).addTo(map);
    }

    if (polygonLayer) {
        polygonLayer.remove();
    }
    if (props.polygon && props.polygon.length) {
        polygonLayer = L.polygon(props.polygon, { color: '#0077ff', weight: 2, fillOpacity: 0.08 }).addTo(map);
    }
}

onMounted(() => {
    map = L.map(id).setView(props.center, props.zoom);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    renderOverlays();
});

onBeforeUnmount(() => {
    if (map) {
        map.remove();
    }
});

watch(
    () => props.center,
    (newCenter) => {
        if (map) map.panTo(newCenter);
    },
    { deep: true }
);

watch(
    () => props.zoom,
    (newZoom) => {
        if (map) map.setZoom(newZoom);
    }
);

watch(
    () => [props.markers, props.polygon],
    () => {
        renderOverlays();
    },
    { deep: true }
);
</script>

<template>
    <div :id="id"></div>
</template>

<style scoped>
div {
    height: 40vh;
}
</style>