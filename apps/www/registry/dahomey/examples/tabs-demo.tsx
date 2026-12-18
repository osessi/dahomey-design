import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";

export default function TabsDemo() {
  return (
    <div className="grid w-full max-w-md gap-10">
      <Tabs defaultValue="preview">
        <TabsList aria-label="Vue du composant">
          <TabsTrigger value="preview">Aperçu</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
        </TabsList>
        <TabsContent value="preview" className="text-muted-foreground">
          Le rendu en direct, à rejouer.
        </TabsContent>
        <TabsContent value="code" className="text-muted-foreground">
          Le vrai code, prêt à modifier.
        </TabsContent>
        <TabsContent value="api" className="text-muted-foreground">
          Props, types et valeurs par défaut.
        </TabsContent>
      </Tabs>

      <Tabs defaultValue="overview">
        <TabsList variant="line" aria-label="Projet">
          <TabsTrigger value="overview">Vue d’ensemble</TabsTrigger>
          <TabsTrigger value="activity">Activité</TabsTrigger>
          <TabsTrigger value="settings">Réglages</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="text-muted-foreground">
          Tous les composants du registre, dix thèmes.
        </TabsContent>
        <TabsContent value="activity" className="text-muted-foreground">
          Badge mis à jour il y a deux jours.
        </TabsContent>
        <TabsContent value="settings" className="text-muted-foreground">
          Palette Latérite, mode sombre.
        </TabsContent>
      </Tabs>
    </div>
  );
}
