
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2, Plus, TestTube, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ApiKey {
  id: string;
  key: string;
  label: string;
  isActive: boolean;
  lastTested?: string;
}

export default function AdminPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [showKeys, setShowKeys] = useState<{ [id: string]: boolean }>({});
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    try {
      const response = await fetch('/api/admin/api-keys');
      if (response.ok) {
        const keys = await response.json();
        setApiKeys(keys);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las API keys",
        variant: "destructive"
      });
    }
  };

  const addApiKey = async () => {
    if (!newKeyLabel.trim() || !newKeyValue.trim()) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch('/api/admin/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: newKeyLabel.trim(),
          key: newKeyValue.trim()
        })
      });

      if (response.ok) {
        setNewKeyLabel('');
        setNewKeyValue('');
        loadApiKeys();
        toast({
          title: "Éxito",
          description: "API key agregada correctamente"
        });
      } else {
        throw new Error('Failed to add API key');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo agregar la API key",
        variant: "destructive"
      });
    }
  };

  const removeApiKey = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/api-keys/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        loadApiKeys();
        toast({
          title: "Éxito",
          description: "API key eliminada correctamente"
        });
      } else {
        throw new Error('Failed to remove API key');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la API key",
        variant: "destructive"
      });
    }
  };

  const testApiKey = async (id: string, key: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/test-api-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key })
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        toast({
          title: "Prueba exitosa",
          description: "La API key funciona correctamente"
        });
        // Update the last tested time
        setApiKeys(keys => keys.map(k => 
          k.id === id ? { ...k, lastTested: new Date().toISOString() } : k
        ));
      } else {
        toast({
          title: "Prueba fallida",
          description: result.error || "La API key no funciona",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo probar la API key",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleKeyVisibility = (id: string) => {
    setShowKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const maskKey = (key: string) => {
    if (key.length <= 8) return '*'.repeat(key.length);
    return key.substring(0, 4) + '*'.repeat(key.length - 8) + key.substring(key.length - 4);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Panel de Administración
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gestiona las API keys de Gemini para el sistema
          </p>
        </div>

        {/* Add new API key */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Agregar Nueva API Key
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Etiqueta</label>
                <Input
                  value={newKeyLabel}
                  onChange={(e) => setNewKeyLabel(e.target.value)}
                  placeholder="Ej: Gemini Key Principal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">API Key</label>
                <Input
                  type="password"
                  value={newKeyValue}
                  onChange={(e) => setNewKeyValue(e.target.value)}
                  placeholder="AIza..."
                />
              </div>
            </div>
            <Button onClick={addApiKey} className="w-full md:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Agregar API Key
            </Button>
          </CardContent>
        </Card>

        {/* API Keys list */}
        <Card>
          <CardHeader>
            <CardTitle>API Keys Configuradas ({apiKeys.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {apiKeys.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No hay API keys configuradas
              </div>
            ) : (
              <div className="space-y-4">
                {apiKeys.map((apiKey) => (
                  <div
                    key={apiKey.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {apiKey.label}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          apiKey.isActive 
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {apiKey.isActive ? 'Activa' : 'Inactiva'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                          {showKeys[apiKey.id] ? apiKey.key : maskKey(apiKey.key)}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleKeyVisibility(apiKey.id)}
                        >
                          {showKeys[apiKey.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                      {apiKey.lastTested && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Última prueba: {new Date(apiKey.lastTested).toLocaleString()}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => testApiKey(apiKey.id, apiKey.key)}
                        disabled={isLoading}
                      >
                        <TestTube className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeApiKey(apiKey.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
