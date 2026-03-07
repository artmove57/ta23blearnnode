<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';

const cookies = ref(0);
const lifetimeCookies = ref(0);
const clickPower = ref(1);

const buildingMultipliers = reactive({
    Cursor: 1,
    Grandma: 1,
    Farm: 1,
    Factory: 1,
});

const buildings = ref([
    { name: 'Cursor', price: 15, basePrice: 15, baseCps: 0.1, count: 0 },
    { name: 'Grandma', price: 100, basePrice: 100, baseCps: 1, count: 0 },
    { name: 'Farm', price: 1000, basePrice: 1000, baseCps: 10, count: 0 },
    { name: 'Factory', price: 10_000, basePrice: 10_000, baseCps: 100, count: 0 },
]);

const upgrades = ref([
    {
        id: 'bigger-clicks',
        name: 'Bigger Clicks',
        cost: 50,
        description: '+1 click power',
        purchased: false,
        apply: () => {
            clickPower.value += 1;
        },
    },
    {
        id: 'click-storm',
        name: 'Click Storm',
        cost: 200,
        description: 'Clicks are worth 3x',
        purchased: false,
        apply: () => {
            clickPower.value *= 3;
        },
    },
    {
        id: 'cursor-overclock',
        name: 'Cursor Overclock',
        cost: 300,
        description: 'Cursor cps x2',
        purchased: false,
        apply: () => {
            buildingMultipliers.Cursor *= 2;
        },
    },
    {
        id: 'grandma-recipes',
        name: 'Grandma Recipes',
        cost: 800,
        description: 'Grandma cps x2',
        purchased: false,
        apply: () => {
            buildingMultipliers.Grandma *= 2;
        },
    },
    {
        id: 'farm-fertilizer',
        name: 'Farm Fertilizer',
        cost: 2_500,
        description: 'Farm cps x2',
        purchased: false,
        apply: () => {
            buildingMultipliers.Farm *= 2;
        },
    },
]);

const stats = reactive({
    goldenCollected: 0,
});

const totalBuildings = computed(() => buildings.value.reduce((sum, b) => sum + b.count, 0));

const achievements = ref([
    { id: 'first', label: 'First Click', condition: 'Reach 1 cookie', unlocked: false, check: () => lifetimeCookies.value >= 1 },
    { id: 'hundred', label: 'Baker', condition: 'Reach 100 cookies', unlocked: false, check: () => lifetimeCookies.value >= 100 },
    { id: 'thousand', label: 'Factory Owner', condition: 'Reach 1 000 cookies', unlocked: false, check: () => lifetimeCookies.value >= 1000 },
    { id: 'builder', label: 'Estate Builder', condition: 'Own 10 buildings', unlocked: false, check: () => totalBuildings.value >= 10 },
    { id: 'golden', label: 'Golden Touch', condition: 'Collect a golden cookie', unlocked: false, check: () => stats.goldenCollected > 0 },
]);

const goldenCookie = reactive({
    visible: false,
    reward: 0,
    x: 50,
    y: 50,
});

const cps = computed(() => {
    return buildings.value.reduce((sum, building) => {
        const multiplier = buildingMultipliers[building.name] || 1;
        return sum + building.baseCps * multiplier * building.count;
    }, 0);
});

function updateAchievements() {
    achievements.value.forEach((achievement) => {
        if (!achievement.unlocked && achievement.check()) {
            achievement.unlocked = true;
        }
    });
}

function clickCookie() {
    cookies.value += clickPower.value;
    lifetimeCookies.value += clickPower.value;
    updateAchievements();
}

function buyBuilding(building) {
    if (cookies.value < building.price) return;
    cookies.value -= building.price;
    building.count += 1;
    building.price = Math.ceil(building.price * 1.15);
    updateAchievements();
}

function buyUpgrade(upgrade) {
    if (upgrade.purchased || cookies.value < upgrade.cost) return;
    cookies.value -= upgrade.cost;
    upgrade.purchased = true;
    upgrade.apply();
    updateAchievements();
}

function tick() {
    const gained = cps.value;
    cookies.value += gained;
    lifetimeCookies.value += gained;
    document.title = '🍪 ' + cookies.value.toFixed(1) + ' cookies';
    updateAchievements();
}

function spawnGoldenCookie() {
    if (goldenCookie.visible) return;
    const base = Math.max(50, Math.round(lifetimeCookies.value * 0.05));
    const cpsBonus = Math.round(cps.value * 20);
    goldenCookie.reward = base + cpsBonus + 25;
    goldenCookie.x = 15 + Math.random() * 70;
    goldenCookie.y = 10 + Math.random() * 70;
    goldenCookie.visible = true;
    setTimeout(() => {
        goldenCookie.visible = false;
    }, 9000);
}

function collectGoldenCookie() {
    if (!goldenCookie.visible) return;
    cookies.value += goldenCookie.reward;
    lifetimeCookies.value += goldenCookie.reward;
    stats.goldenCollected += 1;
    goldenCookie.visible = false;
    updateAchievements();
}

let tickTimer = null;
let goldenTimer = null;

onMounted(() => {
    tickTimer = setInterval(tick, 1000);
    goldenTimer = setInterval(() => {
        if (Math.random() < 0.35) {
            spawnGoldenCookie();
        }
    }, 12_000);
});

onBeforeUnmount(() => {
    clearInterval(tickTimer);
    clearInterval(goldenTimer);
});
</script>

<template>
    <div class="columns is-multiline">
        <div class="column is-4 has-background-primary has-text-centered p-5 cookie-stats">
            <h1 class="is-size-1">{{ cookies.toFixed(1) }} cookies</h1>
            <p class="is-size-5">Lifetime: {{ lifetimeCookies.toFixed(1) }}</p>
            <h3 class="is-size-3">{{ cps.toFixed(1) }} cps</h3>

            <div class="mt-5 cookie-field">
                <figure class="image is-square is-clickable" @click="clickCookie">
                    <img src="https://sweetlorens.com/cdn/shop/products/Copy-of-Chocolate-Chunk-Full-Cookie-transparent-background.png?v=1687811511" alt="Cookie" />
                </figure>
                <button
                    v-if="goldenCookie.visible"
                    class="golden-cookie"
                    :style="{ left: goldenCookie.x + '%', top: goldenCookie.y + '%' }"
                    @click="collectGoldenCookie"
                >
                    🍪✨
                </button>
            </div>
        </div>

        <div class="column is-4">
            <div class="box">
                <h2 class="title is-4">Upgrades</h2>
                <div v-if="upgrades.length === 0" class="has-text-grey">No upgrades available</div>
                <div v-else class="buttons is-flex is-flex-direction-column">
                    <button
                        v-for="upgrade in upgrades"
                        :key="upgrade.id"
                        class="button is-light is-fullwidth mb-2"
                        :disabled="upgrade.purchased || cookies < upgrade.cost"
                        @click="buyUpgrade(upgrade)"
                    >
                        <span class="is-pulled-left">{{ upgrade.name }}</span>
                        <span class="is-pulled-right">🍪 {{ upgrade.cost }}</span>
                        <br />
                        <small>{{ upgrade.description }}</small>
                        <span v-if="upgrade.purchased" class="tag is-success ml-2">Bought</span>
                    </button>
                </div>
            </div>

            <div class="box">
                <h2 class="title is-4">Achievements</h2>
                <div class="tags">
                    <span
                        v-for="achievement in achievements"
                        :key="achievement.id"
                        class="tag"
                        :class="achievement.unlocked ? 'is-success' : 'is-light'"
                        :title="achievement.condition"
                    >
                        {{ achievement.label }}
                    </span>
                </div>
            </div>
        </div>

        <div class="column is-4">
            <div class="box">
                <h2 class="title is-4">Buildings</h2>
                <div class="buttons is-flex is-flex-direction-column">
                    <button
                        v-for="building in buildings"
                        :key="building.name"
                        class="button is-primary is-fullwidth mb-2"
                        :disabled="cookies < building.price"
                        @click="buyBuilding(building)"
                    >
                        <div class="is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap" style="width: 100%">
                            <span>{{ building.name }} (#{{ building.count }})</span>
                            <span>Cost: 🍪 {{ building.price }}</span>
                            <span>Cps: {{ (building.baseCps * (buildingMultipliers[building.name] || 1) * building.count).toFixed(1) }}</span>
                        </div>
                    </button>
                </div>
            </div>
            <div class="box">
                <p>Total buildings: {{ totalBuildings }}</p>
                <p>Golden cookies collected: {{ stats.goldenCollected }}</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.cookie-field {
    position: relative;
    display: inline-block;
    width: 100%;
}

.cookie-stats {
    color: #000;
}

.golden-cookie {
    position: absolute;
    transform: translate(-50%, -50%);
    border: none;
    background: transparent;
    font-size: 2.4rem;
    cursor: pointer;
    filter: drop-shadow(0 0 6px rgba(255, 215, 0, 0.8));
    animation: floaty 1.2s ease-in-out infinite alternate;
}

@keyframes floaty {
    from {
        transform: translate(-50%, -50%) translateY(-4px);
    }
    to {
        transform: translate(-50%, -50%) translateY(4px);
    }
}
</style>