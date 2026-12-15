<script setup lang="ts">
const reload = () => {
  window.location.reload()
}
</script>

<template>
  <div class="error-page">
    <div class="error-card">
      <div class="error-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="icon-danger"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      </div>
      <h1>Erreur de connexion</h1>
      <p class="error-message">
        Nous n'avons pas pu vous connecter automatiquement à l'interface d'administration.
      </p>
      <div class="error-details">
        <p>Veuillez vérifier les points suivants :</p>
        <ul>
          <li>Vos identifiants dans le fichier <code>.env</code></li>
          <li>La disponibilité de l'API</li>
          <li>Votre connexion internet</li>
        </ul>
      </div>
      <div
        :style="{
          display: 'flex',
          flexDirection: 'row',
          gap: '16px',
          justifyContent: 'center',
          marginBottom: '24px',
        }"
      >
        <NuxtLink href="/login" class="retry-btn">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M23 4v6h-6" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Se reconnecter
        </NuxtLink>
        <button class="retry-btn" @click="reload">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M23 4v6h-6" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Réessayer
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.error-page {
  align-items: center;
  display: flex;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
}

.error-card {
  background-color: var(--card-bg-light);
  border: 1px solid var(--border-light);
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  max-width: 480px;
  padding: 40px;
  text-align: center;
  width: 100%;
}

@media (prefers-color-scheme: dark) {
  .error-card {
    background-color: var(--card-bg-dark);
    border-color: var(--border-dark);
  }
}

.error-icon {
  margin-bottom: 24px;
}

.icon-danger {
  color: #ef4444;
}

h1 {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 12px;
}

.error-message {
  color: #6b7280;
  margin-bottom: 24px;
}

@media (prefers-color-scheme: dark) {
  .error-message {
    color: #9ca3af;
  }
}

.error-details {
  background-color: #f9fafb;
  border-radius: 8px;
  margin-bottom: 32px;
  padding: 16px;
  text-align: left;
}

@media (prefers-color-scheme: dark) {
  .error-details {
    background-color: #374151;
  }
}

.error-details p {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0 0 8px;
}

.error-details ul {
  color: #4b5563;
  font-size: 0.875rem;
  margin: 0;
  padding-left: 20px;
}

@media (prefers-color-scheme: dark) {
  .error-details ul {
    color: #d1d5db;
  }
}

.retry-btn {
  align-items: center;
  background-color: var(--primary);
  border: none;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  font-weight: 600;
  gap: 8px;
  justify-content: center;
  padding: 12px 24px;
  transition: background-color 0.2s;
  width: 100%;
}

.retry-btn:hover {
  background-color: var(--primary-hover);
}
</style>
