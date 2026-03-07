<script setup>
import { computed, ref } from 'vue';
import LeafletMap from '../components/LeafletMap.vue';

const coords = ref([59.42691, 24.74344]);
const zoom = ref(19);

const homeCoords = [59.43018561217008, 24.762105347694224];
const homePolygon = [
    [59.43033566712215, 24.762030916401134],
    [59.43030122274879, 24.762306513351234],
    [59.43001986888158, 24.76217508512199],
    [59.43005431354127, 24.761898147067512],
];

const markers = computed(() => [
    { latlng: homeCoords, label: 'Kodu (Mardi tn 4)' },
]);

function goHome() {
    coords.value = [...homeCoords];
    zoom.value = 18;
}

function goTartu() {
    coords.value = [58.378003935892494, 26.727245723399832];
    zoom.value = 15;
}
</script>

<template>
    <div class="buttons mb-3">
        <button class="button is-primary" @click="goHome">Go to Home</button>
        <button class="button" @click="goTartu">Go to Tartu</button>
    </div>
    <input type="range" min="1" max="19" step="1" v-model="zoom" class="mb-3">
    <LeafletMap :center="coords" :zoom="zoom" :markers="markers" :polygon="homePolygon"></LeafletMap>
    <LeafletMap :center="[59.4332429007378, 24.75129553356808]" :zoom="10"></LeafletMap>
</template>