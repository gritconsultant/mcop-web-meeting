<template>
  <div class="space-y-4">
    <UCSkeleton variant="text" width="260px" height="16px" />
    <UCSkeleton variant="title" width="360px" height="28px" />
    <div class="flex justify-between pb-4">
      <UCSkeleton variant="title" width="120px" height="28px" />
      <UCSkeleton variant="button" width="200px" height="40px" rounded="full" />
    </div>
    <div class="flex flex-wrap gap-x-8 gap-y-2">
      <UCSkeleton
        v-for="m in 4"
        :key="m"
        variant="text"
        width="200px"
        height="16px"
        :delay="m * 70"
      />
    </div>
    <div class="flex flex-wrap gap-x-8 gap-y-2">
      <UCSkeleton
        v-for="m in 3"
        :key="m"
        variant="text"
        width="200px"
        height="16px"
        :delay="m * 70"
      />
    </div>
    <div
      class="mx-auto max-w-5xl space-y-4 rounded-xl border border-neutral-200 bg-white p-4"
    >
      <UCSkeleton variant="title" width="300px" height="24px" />
      <UCSkeleton variant="block" height="56px" rounded="lg" />
      <UCSkeleton variant="block" height="96px" rounded="lg" />
      <UCSkeleton variant="text" width="50%" height="16px" />
      <UCSkeleton variant="block" height="80px" rounded="lg" />
    </div>
  </div>
</template>
