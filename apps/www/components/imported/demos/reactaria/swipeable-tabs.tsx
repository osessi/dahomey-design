"use client";

/**
 * Onglets à balayer demo, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {Tabs} from '@/registry/dahomey/reactaria/swipeable-tabs/tabs';
import {TabList} from '@/registry/dahomey/reactaria/swipeable-tabs/tab-list';
import {Tab} from '@/registry/dahomey/reactaria/swipeable-tabs/tab';
import {TabPanel} from '@/registry/dahomey/reactaria/swipeable-tabs/tab-panel';
import {TabSelectionIndicator} from '@/registry/dahomey/reactaria/swipeable-tabs/tab-selection-indicator';
import {TabPanelCarousel} from '@/registry/dahomey/reactaria/swipeable-tabs/tab-panel-carousel';

// The docs example « Swipeable Tabs », its sample text in French.
export default function Demo() {
  return (
    // The selection pill blends with what is under it (mix-blend-difference): the stage's own surface, painted here.
    <div className="bg-surface-2">
    <Tabs className="w-[400px] max-w-full">
      <TabList aria-label="Espace de travail">
        <Tab id="home">Accueil</Tab>
        <Tab id="files">Fichiers</Tab>
        <Tab id="search">Recherche</Tab>
        <Tab id="settings">Réglages</Tab>
      </TabList>
      <TabSelectionIndicator />
      <TabPanelCarousel>
        <TabPanel id="home" shouldForceMount>
          <p className="font-bold">Accueil</p>
          <p>Vos derniers fichiers, les tâches du jour et l’activité de l’équipe, réunis sur un seul écran.</p>
        </TabPanel>
        <TabPanel id="files" shouldForceMount>
          <p className="font-bold">Fichiers</p>
          <p>Les documents partagés avec vous, classés par dossier et par date de modification.</p>
        </TabPanel>
        <TabPanel id="search" shouldForceMount>
          <p className="font-bold">Recherche</p>
          <p>Retrouvez un fichier, une personne ou un message en quelques lettres.</p>
        </TabPanel>
        <TabPanel id="settings" shouldForceMount>
          <p className="font-bold">Réglages</p>
          <p>Langue, notifications et confidentialité : tout se règle ici et s’enregistre aussitôt.</p>
        </TabPanel>
      </TabPanelCarousel>
    </Tabs>
    </div>
  );
}