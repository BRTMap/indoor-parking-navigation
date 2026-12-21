<script setup>
import { computed } from "vue";
import i18n from "@/i18n";

const props = defineProps({
  spaces: { type: Array, required: true },
  floorId: { type: String, required: true },
  visible: Boolean,
  bottomSearch: Boolean,
});
defineEmits(["close"]);
const t = (key) => i18n.global.t(`mapParking.${key}`);
const floorSpaces = computed(() =>
  props.spaces.filter((item) => item.poi?.FLOOR_ID === props.floorId),
);
const idleCount = computed(() => floorSpaces.value.filter((item) => item.status === "IDLE").length);
const occupyCount = computed(() => floorSpaces.value.length - idleCount.value);
</script>

<template>
	<transition name="parking-status">
		<div
			v-if="visible && floorSpaces.length"
			class="empty-parking-status-layer" :class="{ 'bottom-search': bottomSearch }">
			<div class="item idle">
				<i></i><span>{{ t("idle") }}</span><span>{{ idleCount }}</span>
			</div>
			<div class="item occupy">
				<i></i><span>{{ t("occupied") }}</span><span>{{ occupyCount }}</span>
			</div>
			<button
				type="button"
				class="close"
				:aria-label="t('close')"
				@click="$emit('close')">
				<i class="brt-icon brt-close"></i>
			</button>
		</div>
	</transition>
</template>

<style scoped>
	.empty-parking-status-layer {
		position: absolute;
		top: 68px;
		left: 50%;
		z-index: 10;
		height: 40px;
		padding: 0 12px;
		display: flex;
		align-items: center;
		gap: 12px;
		color: rgba(255, 255, 255, 0.85);
		border-radius: 8px;
		background-color: rgba(0, 0, 0, 0.7);
		transform: translateX(-50%);
	}

	.bottom-search { top: 16px; }

	.item {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 12px;
		white-space: nowrap;
	}

	.item > i {
		width: 14px;
		height: 8px;
		display: block;
		border: 1px solid #fff;
	}

	.item.idle,
	.item.idle > i { color: #3ce3b8; }
	.item.idle > i { background-color: #3ce3b8; }
	.item.occupy,
	.item.occupy > i { color: #f9b2b2; }
	.item.occupy > i { background-color: #f9b2b2; }

	.close {
		width: 18px;
		height: 24px;
		padding: 0;
		color: rgba(255, 255, 255, 0.8);
		border: 0;
		background: transparent;
		cursor: pointer;
	}

	.close .brt-icon { font-size: 14px; }

	.parking-status-enter-active,
	.parking-status-leave-active { transition: all 0.2s ease; }
	.parking-status-enter-from,
	.parking-status-leave-to { opacity: 0; transform: translate(-50%, -12px); }
</style>
