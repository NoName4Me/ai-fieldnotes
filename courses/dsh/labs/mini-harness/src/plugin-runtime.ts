export type Disposer = () => void | Promise<void>;

export interface PluginContext {
  provide<T>(key: string, value: T): void;
  get<T>(key: string): T;
  onDispose(disposer: Disposer): void;
}

export interface Plugin {
  name: string;
  install(context: PluginContext): void | Disposer | Promise<void | Disposer>;
}

interface InstalledPlugin {
  disposers: Disposer[];
  services: Map<string, unknown>;
}

export class PluginRuntime {
  private readonly services = new Map<string, unknown>();
  private readonly plugins = new Map<string, InstalledPlugin>();

  async install(plugin: Plugin): Promise<void> {
    if (this.plugins.has(plugin.name)) throw new Error(`Plugin already installed: ${plugin.name}`);
    const installed: InstalledPlugin = { disposers: [], services: new Map() };
    const context: PluginContext = {
      provide: (key, value) => {
        if (this.services.has(key)) throw new Error(`Service already provided: ${key}`);
        this.services.set(key, value);
        installed.services.set(key, value);
      },
      get: <T>(key: string) => {
        if (!this.services.has(key)) throw new Error(`Service not found: ${key}`);
        return this.services.get(key) as T;
      },
      onDispose: disposer => installed.disposers.push(disposer),
    };

    try {
      const disposer = await plugin.install(context);
      if (disposer) installed.disposers.push(disposer);
      this.plugins.set(plugin.name, installed);
    } catch (error) {
      await this.cleanup(installed);
      throw error;
    }
  }

  get<T>(key: string): T {
    if (!this.services.has(key)) throw new Error(`Service not found: ${key}`);
    return this.services.get(key) as T;
  }

  async uninstall(name: string): Promise<void> {
    const installed = this.plugins.get(name);
    if (!installed) return;
    this.plugins.delete(name);
    await this.cleanup(installed);
  }

  async dispose(): Promise<void> {
    for (const name of [...this.plugins.keys()].reverse()) await this.uninstall(name);
  }

  private async cleanup(installed: InstalledPlugin): Promise<void> {
    for (const disposer of installed.disposers.reverse()) await disposer();
    for (const [key, value] of installed.services) {
      if (this.services.get(key) === value) this.services.delete(key);
    }
  }
}
