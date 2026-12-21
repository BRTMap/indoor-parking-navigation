<script setup>
	import { onBeforeUnmount, ref, watch } from "vue";
	import i18n from "@/i18n";

	const t = (key) => i18n.global.t(`mapParking.${key}`);

	const props = defineProps({
		visible: { type: Boolean, default: false },
		poi: { type: Object, default: null },
		autoRecommend: { type: Boolean, default: false },
		duration: { type: Number, default: 15 },
	});

	const emit = defineEmits(["update:visible", "close", "goto"]);
	const downTime = ref(props.duration);
	let timer = null;

	function stopCountdown() {
		window.clearInterval(timer);
		timer = null;
	}

	function close() {
		stopCountdown();
		emit("update:visible", false);
		emit("close");
	}

	function startCountdown() {
		stopCountdown();
		downTime.value = props.duration;
		timer = window.setInterval(() => {
			downTime.value -= 1;
			if (downTime.value <= 0) close();
		}, 1000);
	}

	function gotoParking() {
		stopCountdown();
		emit("goto", props.poi);
		emit("update:visible", false);
	}

	watch(() => props.visible, (visible) => {
		if (visible && props.poi) startCountdown();
		else stopCountdown();
	}, { immediate: true });

	onBeforeUnmount(stopCountdown);

	defineExpose({
		show: startCountdown,
		hide: stopCountdown,
		close,
	});
</script>

<template>
	<transition name="parking-nav">
		<div
			v-if="visible && poi"
			class="empty-parking-nav-layer" role="dialog" aria-modal="true" :aria-label="t(autoRecommend ? 'rerouteTitle' : 'recommendTitle')">
			<div class="panel">
				<div class="content">
					<div class="title">{{ t(autoRecommend ? "rerouteTitle" : "recommendTitle") }}</div>
					<div class="parking-name">
						<span>{{ poi.NAME }}</span>
						<span>{{ poi.FLOOR_NAME }}{{ i18n.global.t("emptyParking.floorSuffix") }}</span>
					</div>
					<div class="tips">
						{{ t(autoRecommend ? "rerouteDescription" : "recommendDescription") }}
					</div>
				</div>
				<div class="buttons">
					<button
						type="button"
						class="btn border"
						@click="close">{{ i18n.global.t("emptyParking.decline") }} ({{ downTime }})</button>
					<button
						type="button"
						class="btn theme"
						@click="gotoParking">{{ t("go") }}</button>
				</div>
			</div>
		</div>
	</transition>
</template>

<style scoped>
	.empty-parking-nav-layer {
		position: fixed;
		inset: 0;
		z-index: 10004;
		background-color: rgba(0, 0, 0, 0.7);
	}

	.panel {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		padding: 0 12px 20px;
		border-radius: 24px 24px 0 0;
		background-color: #fff;
		box-shadow: 0 0 10px rgba(0, 0, 0, 0.12);
	}

	.content {
		padding: 20px 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	.title { color: #232323; font-size: 18px; font-weight: 500; }

	.parking-name {
		height: 36px;
		padding: 0 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		color: var(--brt-primary, #0099ff);
		border-radius: 4px;
		background-color: rgba(0, 153, 255, 0.1);
		font-size: 18px;
	}

	.tips { color: rgba(35, 35, 35, 0.6); font-size: 12px; }

	.buttons { width: 100%; display: flex; gap: 8px; background-color: #fff; }
	.btn {
		flex: 1;
		height: 45px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: rgba(35, 35, 35, 0.8);
		border: 1px solid rgba(35, 35, 35, 0.3);
		border-radius: 4px;
		background: none;
		font: inherit;
		font-size: 17px;
		cursor: pointer;
	}
	.btn.theme { color: #fff; border-color: var(--brt-primary, #0099ff); background-color: var(--brt-primary, #0099ff); }

	.parking-nav-enter-active,
	.parking-nav-leave-active { transition: opacity 0.2s ease; }
	.parking-nav-enter-active .panel,
	.parking-nav-leave-active .panel { transition: transform 0.2s ease; }
	.parking-nav-enter-from,
	.parking-nav-leave-to { opacity: 0; }
	.parking-nav-enter-from .panel,
	.parking-nav-leave-to .panel { transform: translateY(100%); }
</style>
