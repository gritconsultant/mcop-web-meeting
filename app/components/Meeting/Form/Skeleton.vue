<template>
  <div class="meeting-form-skeleton flex w-full min-w-0 flex-col gap-5" aria-busy="true">
    <div class="flex flex-wrap items-center gap-2">
      <UCSkeleton variant="text" width="96px" height="14px" />
      <UCSkeleton variant="line" width="10px" height="10px" />
      <UCSkeleton variant="text" width="140px" height="14px" />
    </div>

    <div class="meeting-form-page__title">
      <UCSkeleton variant="title" width="180px" height="22px" />
      <UCSkeleton variant="badge" width="120px" height="28px" rounded="full" />
    </div>

    <div class="meeting-form-stepper">
      <div class="meeting-form-stepper__list">
        <div
          v-for="index in 4"
          :key="`step-skel-${index}`"
          class="meeting-form-stepper__item flex flex-col items-center gap-1.5"
        >
          <div
            v-if="index < 4"
            class="meeting-form-stepper__line"
            aria-hidden="true"
          />
          <UCSkeleton
            variant="avatar"
            width="40px"
            height="40px"
            rounded="full"
            :delay="index * 40"
          />
          <UCSkeleton
            variant="text"
            :width="index === 1 ? '72px' : '56px'"
            height="12px"
            :delay="index * 40 + 20"
          />
          <UCSkeleton
            v-if="index === 1"
            variant="text"
            width="64px"
            height="12px"
            :delay="index * 40 + 40"
          />
        </div>
      </div>
    </div>

    <div class="meeting-form-page__body">
      <UCSkeletonForm :rows="2" :columns="2" />
      <div class="mt-4 space-y-2">
        <UCSkeleton variant="text" width="25%" height="12px" />
        <UCSkeleton variant="block" height="160px" rounded="lg" />
      </div>
    </div>

    <div class="meeting-form-page__footer">
      <UCSkeleton variant="button" width="96px" height="40px" />
      <div class="meeting-form-page__footer-actions">
        <UCSkeleton variant="button" width="120px" height="40px" />
        <UCSkeleton variant="button" width="96px" height="40px" />
      </div>
    </div>
  </div>
</template>
