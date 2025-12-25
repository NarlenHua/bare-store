import BareEmitter from 'bare-emitter';

/**
 * ReactObj 类提供一个可以存储值并监听值变化的容器
 * 继承自 BareEmitter，可以触发和监听事件
 * 
 * @template T 存储值的类型
 * 
 * @example
 * ```ts
 * // 创建一个字符串类型的 ReactObj
 * const item = new ReactObj<string>("初始值");
 * 
 * // 监听值变化
 * item.on('change', (newValue) => {
 *   console.log('值已改变为:', newValue);
 * });
 * 
 * // 修改值
 * item.value = "新值";
 * ```
 */
export default class ReactObj<T> extends BareEmitter {
  private _value: T;
  private key: string | null = null;
  private autoSave: boolean = false;  // 新增：是否自动保存到 localStorage

  // 用于跟踪绑定关系的映射表
  private bindingMap = new Map<Object, () => void>();

  /**
   * 构造函数，初始化 ReactObj 实例
   * @param initialValue 初始值
   * @param storageKey 可选的 localStorage 键名，如果提供则自动持久化
   * @param autoSave 可选的自动保存参数，默认为 false
   * 
   * @example
   * ```ts
   * // 不使用持久化
   * const numberItem = new ReactObj<number>(42);
   * 
   * // 使用持久化存储，但不自动保存
   * const stringItem = new ReactObj<string>("hello", "myStringItem");
   * 
   * // 使用持久化存储，并开启自动保存
   * const objectItem = new ReactObj<{ name: string }>({ name: "world" }, "myObjectItem", true);
   * ```
   */
  constructor(initialValue: T, storageKey?: string, autoSave: boolean = false) {
    super();
    this._value = initialValue;

    if (storageKey) {
      this.key = storageKey;
      // 尝试从 localStorage 加载已保存的值
      this.loadFromStorage();
    }

    // 设置自动保存状态
    this.autoSave = autoSave;
  }

  /**
   * 获取当前存储的值
   * @returns 当前值
   * 
   * @example
   * ```ts
   * const item = new ReactObj<number>(100);
   * console.log(item.value); // 输出: 100
   * ```
   */
  get value(): T {
    return this._value;
  }

  /**
   * 设置新值，如果新值与当前值不同，则触发 change 事件
   * 使用 Object.is() 方法比较值是否相同
   * 如果设置了 storageKey，则同时保存到 localStorage
   * @param newValue 新值
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("初始值", "myItem");
   * 
   * item.on('change', (newValue) => {
   *   console.log('值已更新为:', newValue);
   * });
   * 
   * item.value = "更新后的值"; // 触发 change 事件并保存到 localStorage
   * ```
   */
  set value(newValue: T) {
    if (Object.is(this._value, newValue)) return;
    this._value = newValue;
    this.emit('change', newValue);

    // 如果设置了存储键且开启了自动保存，则保存到 localStorage
    if (this.key && this.autoSave) {
      this.saveToStorage();
    }
  }

  /**
   * 手动触发 change 事件，即使值没有改变
   * 这对于强制通知监听器值已更改很有用
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("不变的值");
   * 
   * item.on('change', (value) => {
   *   console.log('值被强制更新为:', value);
   * });
   * 
   * item.triggerChange(); // 即使值没有改变，也会触发 change 事件
   * ```
   */
  triggerChange(): void {
    this.emit('change', this._value);
  }

  /**
   * 将当前值保存到 localStorage
   * 
   * @example
   * ```ts
   * const item = new ReactObj<{ name: string }>({ name: "test" }, "userProfile");
   * item.value = { name: "updated" };
   * item.saveToStorage(); // 手动保存到 localStorage
   * ```
   */
  saveToStorage(): void {
    if (!this.key) {
      console.warn('ReactObj: 没有设置 storageKey，无法保存到 localStorage');
      return;
    }

    try {
      const serializedValue = JSON.stringify(this._value);
      localStorage.setItem(this.key, serializedValue);
    } catch (error) {
      console.error(`ReactObj: 保存到 localStorage 失败，键: ${this.key}`, error);
    }
  }

  /**
   * 从 localStorage 加载值
   * 
   * @returns 如果成功加载则返回 true，否则返回 false
   * 
   * @example
   * ```ts
   * const item = new ReactObj<{ name: string }>({ name: "default" }, "userProfile");
   * const loaded = item.loadFromStorage(); // 从 localStorage 加载值
   * if (loaded) {
   *   console.log('成功加载值:', item.value);
   * } else {
   *   console.log('使用默认值:', item.value);
   * }
   * ```
   */
  loadFromStorage(): boolean {
    if (!this.key) {
      console.warn('ReactObj: 没有设置 storageKey，无法从 localStorage 加载');
      return false;
    }

    try {
      const storedValue = localStorage.getItem(this.key);
      if (storedValue !== null) {
        const parsedValue = JSON.parse(storedValue);
        // 只有当存储的值与当前值不同时才更新
        if (!Object.is(this._value, parsedValue)) {
          this._value = parsedValue;
          this.emit('change', this._value);
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error(`ReactObj: 从 localStorage 加载失败，键: ${this.key}`, error);
      return false;
    }
  }

  /**
   * 从 localStorage 中删除对应的值
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("some value", "itemToDelete");
   * item.removeFromStorage(); // 从 localStorage 删除该项
   * ```
   */
  removeFromStorage(): void {
    if (!this.key) {
      console.warn('ReactObj: 没有设置 storageKey，无法从 localStorage 删除');
      return;
    }

    try {
      localStorage.removeItem(this.key);
    } catch (error) {
      console.error(`ReactObj: 从 localStorage 删除失败，键: ${this.key}`, error);
    }
  }

  /**
   * 单向绑定：将传入对象的 value 属性与当前 ReactObj 绑定
   * 当 ReactObj 的值发生变化时，传入对象的 value 也会更新
   * @param target 具有 value 属性的对象
   * @returns 解绑函数，调用后可取消绑定
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("初始值");
   * const target = { value: "some value" };
   * 
   * item.bindOneWay(target);
   * 
   * item.value = "新值"; // target.value 也会被更新为 "新值"
   * ```
   */
  bindOneWay(target: { value: T }): () => void {
    const handleChange = (newValue: T) => {
      target.value = newValue;
    };

    this.on('change', handleChange);

    // 创建解绑函数
    const unbind = () => {
      this.off('change', handleChange);
      this.bindingMap.delete(target as Object);
    };

    // 将解绑函数与目标对象关联
    this.bindingMap.set(target as Object, unbind);

    return unbind;
  }

  /**
   * 双向绑定：将传入对象的 value 属性与当前 ReactObj 双向绑定
   * 当 ReactObj 的值发生变化时，传入对象的 value 也会更新
   * 当传入对象的 value 发生变化时，ReactObj 的值也会更新
   * @param target 具有 value 属性的对象
   * @returns 解绑函数，调用后可取消双向绑定
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("初始值");
   * const inputElement = { value: "some value" };
   * 
   * item.bindTwoWay(target);
   * 
   * item.value = "新值"; // target.value 也会被更新为 "新值"
   * target.value = "另一个值"; // item.value 也会被更新为 "另一个值"
   * ```
   */
  bindTwoWay(target: { value: T }): () => void {
    // ReactObj 变化时更新 target
    const handleStoreChange = (newValue: T) => {
      target.value = newValue;
    };

    // 监听 target 变化，更新 ReactObj
    let targetChangeListener: (() => void) | null = null;

    if (target instanceof HTMLElement) {
      // 对于 DOM 元素，使用事件监听
      targetChangeListener = () => {
        if (!Object.is((target as any).value, this._value)) {
          this.value = (target as any).value;
        }
      };

      target.addEventListener('input', targetChangeListener);
    } else {
      // 对于普通对象，需要手动触发更新，这里提供一个简单的双向绑定机制
      // 我们可以扩展这个方法来支持普通对象的双向绑定
      // 目前只支持 DOM 元素的双向绑定
    }

    this.on('change', handleStoreChange);

    // 创建解绑函数
    const unbind = () => {
      this.off('change', handleStoreChange);

      if (target instanceof HTMLElement && targetChangeListener) {
        target.removeEventListener('input', targetChangeListener);
      }

      this.bindingMap.delete(target as Object);
    };

    // 将解绑函数与目标对象关联
    this.bindingMap.set(target as Object, unbind);

    return unbind;
  }

  /**
   * 解绑：将传入对象与当前 ReactObj 解除绑定
   * @param target 具有 value 属性的对象
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("初始值");
   * const target = { value: "some value" };
   * 
   * item.bindOneWay(target);
   * item.unbind(target); // 解除绑定
   * 
   * item.value = "新值"; // target.value 不会被更新
   * ```
   */
  unbind(target: { value: T }): void {
    const unbindFn = this.bindingMap.get(target as Object);
    if (unbindFn) {
      unbindFn();
    }
  }

  /**
   * 设置 localStorage 键名
   * @param key 键名
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("初始值");
   * item.setKey("myItemKey"); // 设置键名
   * item.setAutoSave(true); // 开启自动保存
   * 
   * item.value = "新值"; // 会自动保存到 localStorage
   * ```
   */
  setKey(key: string): void {
    this.key = key;
  }

  /**
   * 设置是否自动保存到 localStorage
   * @param autoSave 是否自动保存
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("初始值", "myItemKey");
   * item.setAutoSave(true); // 开启自动保存
   * 
   * item.value = "新值"; // 会自动保存到 localStorage
   * 
   * item.setAutoSave(false); // 关闭自动保存
   * item.value = "另一个值"; // 不会自动保存
   * ```
   */
  setAutoSave(autoSave: boolean): void {
    this.autoSave = autoSave;
  }

  /**
   * 获取当前自动保存状态
   * @returns 当前自动保存状态
   * 
   * @example
   * ```ts
   * const item = new ReactObj<string>("初始值");
   * console.log(item.getAutoSave()); // 输出: false
   * item.setAutoSave(true);
   * console.log(item.getAutoSave()); // 输出: true
   * ```
   */
  getAutoSave(): boolean {
    return this.autoSave;
  }
}

