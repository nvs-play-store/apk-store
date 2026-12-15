<template>
  <div class="loading-screen">
    <div class="logo-container">
      <div class="logo-svg">
        <img src="/logo.png" alt="Logo" class="logo">
      </div>
      <h1 class="title">
        APK Store Admin
      </h1>
      <div class="loader" />
      <p class="status">
        Connexion automatique...
      </p>
    </div>
  </div>
</template>

<style scoped>
.loading-screen {
  align-items: center;
  background-color: var(--bg-light);
  display: flex;
  height: 100vh;
  justify-content: center;
  left: 0;
  position: fixed;
  top: 0;
  transition: background-color 0.3s;
  width: 100vw;
  z-index: 9999;
}

@media (prefers-color-scheme: dark) {
  .loading-screen {
    background-color: var(--bg-dark);
  }
}

.logo-container {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: center;
}

.logo {
  height: 48px;
}

.logo-svg {
  animation: pulse 2s ease-in-out infinite;
  color: var(--primary);
}

.title {
  display: none;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.loader {
  animation: spin 1s linear infinite;
  border: 3px solid var(--border-light);
  border-radius: 50%;
  border-top-color: var(--primary);
  height: 32px;
  margin-top: 8px;
  width: 32px;
}

@media (prefers-color-scheme: dark) {
  .loader {
    border-color: var(--border-dark);
    border-top-color: var(--primary);
  }
}

.status {
  color: #6b7280;
  font-size: 0.9rem;
}

@media (prefers-color-scheme: dark) {
  .status {
    color: #9ca3af;
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
