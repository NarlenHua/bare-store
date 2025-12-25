import BareEmitter from 'bare-emitter';

/**
 * Store 类用于管理多个值
 * 提供增删改查值的方法
 * 同时提供响应式功能，允许订阅特定键的变化
 * 并提供手动存储和读取整个 Store 数据到 localStorage 的功能
 * 
 * @example
 * ```ts
 * // 创建 Store 实例
 * const store = new Store("myGlobalStore"); // 可选的持久化键名
 * 
 * // 设置值
 * store.set("greeting", "hello");
 * 
 * // 获取值
 * const value = store.get("greeting"); // "hello"
 * 
 * // 订阅变化
 * store.subscribe("greeting", (newValue, oldValue) => {
 *   console.log(`greeting 从 ${oldValue} 变为 ${newValue}`);
 * });
 * 
 * // 更新值
 * store.set("greeting", "world"); // 触发订阅回调
 * ```
 */
export default class Store extends BareEmitter {
  private items: Map<string, any> = new Map();
  private storageKey: string | null = null;

  /**
   * 构造函数，可选择性地传入存储键名
   * @param storageKey 可选的 localStorage 键名，如果提供则可将整个 Store 持久化
   * 
   * @example
   * ```ts
   * // 不使用持久化
   * const store = new Store();
   * 
   * // 使用持久化存储
   * const store = new Store("myGlobalStore");
   * ```
   */
  constructor(storageKey?: string) {
    super();
    if (storageKey) {
      this.storageKey = storageKey;
      // 尝试从 localStorage 加载已保存的值
      this.loadFromStorage();
    }
  }

  /**
   * 添加一个值到 Store 中
   * 如果设置了 storageKey，则会自动保存到 localStorage
   * @param key 标识值的唯一键
   * @param value 要添加的值
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("greeting", "hello");
   * ```
   */
  set<T>(key: string, value: T): void {
    const oldValue = this.items.get(key);
    this.items.set(key, value);

    // 触发键值变化事件
    this.emit(`change:${key}`, value, oldValue);

    // 如果设置了存储键，则自动保存到 localStorage
    if (this.storageKey) {
      this.saveToStorage();
    }
  }

  /**
   * 根据键获取值
   * @param key 要获取的值的键
   * @returns 对应的值，如果不存在则返回 undefined
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("greeting", "hello");
   * 
   * const value = store.get("greeting"); // 返回 "hello"
   * ```
   */
  get<T>(key: string): T | undefined {
    return this.items.get(key) as T | undefined;
  }

  /**
   * 检查是否存在指定键的值
   * @param key 要检查的键
   * @returns 如果存在则返回 true，否则返回 false
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("greeting", "hello");
   * 
   * console.log(store.has("greeting")); // true
   * console.log(store.has("missing")); // false
   * ```
   */
  has(key: string): boolean {
    return this.items.has(key);
  }

  /**
   * 根据键删除值
   * 如果设置了存储键且删除成功，则会自动保存到 localStorage
   * @param key 要删除的值的键
   * @returns 如果成功删除则返回 true，如果不存在则返回 false
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("greeting", "hello");
   * 
   * store.remove("greeting"); // 删除值
   * console.log(store.has("greeting")); // false
   * ```
   */
  remove(key: string): boolean {
    const oldValue = this.items.get(key);
    const result = this.items.delete(key);

    // 触发键值删除事件
    if (result) {
      this.emit(`change:${key}`, undefined, oldValue);
    }

    // 如果设置了存储键，则自动保存到 localStorage
    if (this.storageKey && result) {
      this.saveToStorage();
    }
    return result;
  }

  /**
   * 获取所有键
   * @returns 包含所有键的数组
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("item1", "value1");
   * store.set("item2", "value2");
   * 
   * console.log(store.keys()); // ["item1", "item2"]
   * ```
   */
  keys(): string[] {
    return Array.from(this.items.keys());
  }

  /**
   * 获取 Store 中值的数量
   * @returns Store 中值的数量
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("item1", "value1");
   * store.set("item2", "value2");
   * 
   * console.log(store.size()); // 2
   * ```
   */
  size(): number {
    return this.items.size;
  }

  /**
   * 清空 Store 中的所有值
   * 如果设置了存储键，则会自动保存到 localStorage
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("item1", "value1");
   * store.set("item2", "value2");
   * 
   * store.clear(); // 清空所有值
   * console.log(store.size()); // 0
   * ```
   */
  clear(): void {
    this.items.forEach((value, key) => {
      this.emit(`change:${key}`, undefined, value);
    });

    this.items.clear();

    // 如果设置了存储键，则自动保存到 localStorage
    if (this.storageKey) {
      this.saveToStorage();
    }
  }

  /**
   * 遍历 Store 中的所有值
   * @param callbackFn 对每个元素执行的回调函数
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("item1", "value1");
   * store.set("item2", "value2");
   * 
   * store.forEach((value, key) => {
   *   console.log(`${key}: ${value}`);
   * });
   * ```
   */
  forEach(callbackFn: (value: any, key: string) => void): void {
    this.items.forEach(callbackFn);
  }

  /**
   * 订阅特定键的变化
   * @param key 要订阅的键
   * @param callback 当键值改变时调用的回调函数
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.set("greeting", "hello");
   * 
   * store.subscribe("greeting", (newValue, oldValue) => {
   *   console.log(`greeting 从 ${oldValue} 变为 ${newValue}`);
   * });
   * 
   * store.set("greeting", "world"); // 触发回调
   * ```
   */
  subscribe(key: string, callback: (newValue: any, oldValue: any) => void): void {
    this.on(`change:${key}`, callback);
  }

  /**
   * 取消订阅特定键的变化
   * @param key 要取消订阅的键
   * @param callback 要移除的回调函数
   * 
   * @example
   * ```ts
   * const store = new Store();
   * 
   * const callback = (newValue, oldValue) => {
   *   console.log(`greeting 从 ${oldValue} 变为 ${newValue}`);
   * };
   * 
   * store.subscribe("greeting", callback);
   * store.unsubscribe("greeting", callback); // 取消订阅
   * ```
   */
  unsubscribe(key: string, callback: (newValue: any, oldValue: any) => void): void {
    this.off(`change:${key}`, callback);
  }

  /**
   * 将整个 Store 的数据保存到指定的 localStorage 键下
   * 这会将整个 Store 的状态序列化并保存为一个键值对
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.setStorageKey("myStoreKey");
   * store.set("item1", "value1");
   * store.set("item2", "value2");
   * 
   * store.saveToStorage(); // 将整个 Store 保存到 localStorage
   * ```
   */
  saveToStorage(): void {
    if (!this.storageKey) {
      console.warn('Store: 没有设置 storageKey，无法保存到 localStorage');
      return;
    }

    try {
      const serializedData: Record<string, any> = {};

      this.items.forEach((value, key) => {
        serializedData[key] = value;
      });

      localStorage.setItem(this.storageKey, JSON.stringify(serializedData));
    } catch (error) {
      console.error(`Store: 保存到 localStorage 失败，键: ${this.storageKey}`, error);
    }
  }

  /**
   * 从指定的 localStorage 键加载整个 Store 的数据
   * 这会将之前保存的 Store 状态恢复
   * 
   * @returns 如果成功加载则返回 true，否则返回 false
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.setStorageKey("myStore");
   * 
   * const loaded = store.loadFromStorage(); // 从 localStorage 加载整个 Store
   * if (loaded) {
   *   console.log("Store 加载成功");
   * }
   * ```
   */
  loadFromStorage(): boolean {
    if (!this.storageKey) {
      console.warn('Store: 没有设置 storageKey，无法从 localStorage 加载');
      return false;
    }

    try {
      const storedData = localStorage.getItem(this.storageKey);
      if (storedData !== null) {
        const parsedData = JSON.parse(storedData);

        // 清空现有数据
        this.items.clear();

        // 遍历解析的数据，添加到 Store
        for (const [key, value] of Object.entries(parsedData)) {
          // 使用 Object.is 比较确保值确实不同才触发事件
          const oldValue = this.items.get(key);
          if (!Object.is(oldValue, value)) {
            this.items.set(key, value);
            // 触发键值变化事件，但不保存到存储
            this.emit(`change:${key}`, value, oldValue);
          }
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error(`Store: 从 localStorage 加载失败，键: ${this.storageKey}`, error);
      return false;
    }
  }

  /**
   * 从 localStorage 中删除整个 Store 的数据
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.setStorageKey("myStore");
   * store.removeFromStorage(); // 从 localStorage 删除整个 Store 的数据
   * ```
   */
  removeFromStorage(): void {
    if (!this.storageKey) {
      console.warn('Store: 没有设置 storageKey，无法从 localStorage 删除');
      return;
    }

    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error(`Store: 从 localStorage 删除失败，键: ${this.storageKey}`, error);
    }
  }

  /**
   * 设置或更改 localStorage 键名
   * @param key 键名
   * 
   * @example
   * ```ts
   * const store = new Store();
   * store.setStorageKey("newStorageKey");
   * store.set("item", "value");
   * // 现在会保存到 "newStorageKey" 键下
   * ```
   */
  setStorageKey(key: string): void {
    this.storageKey = key;
  }
}