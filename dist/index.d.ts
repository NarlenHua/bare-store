import { default as default_2 } from 'bare-emitter';

/**
 * 单向绑定装饰器 - 将类属性与 ReactObj 进行单向绑定
 * 仅当 ReactObj 的值变化时，类属性会更新
 *
 * @param reactObj ReactObj 实例
 * @returns 属性装饰器函数
 *
 * @example
 * ```ts
 * class MyClass {
 *   @bindOne(storeItem)
 *   myProperty: string = '';
 * }
 * ```
 */
declare function bindOne<T>(reactObj: ReactObj<T>): (target: any, propertyKey: string) => void;

/**
 * 单向绑定函数，将一个对象的 value 与 ReactObj 绑定
 * @param target 具有 value 属性的对象
 * @param reactObj 可选的 ReactObj 实例，如果未提供则创建一个新的
 * @returns 返回使用的 ReactObj 实例
 *
 * @example
 * ```ts
 * // 使用已有的 ReactObj
 * const existingReactObj = new ReactObj<string>("初始값");
 * const target = { value: "目标값" };
 * const reactObj = bindOneWay(target, existingReactObj);
 *
 * // 或创建新的 ReactObj
 * const newReactObj = bindOneWay(target);
 *
 * // 改变 ReactObj 的值会影响 target.value
 * reactObj.value = "新값";
 * console.log(target.value); // "新값"
 * ```
 */
declare function bindOneWay<T>(target: {
    value: T;
}, reactObj?: ReactObj<T>): ReactObj<T>;

/**
 * 双向绑定装饰器 - 将类属性与 ReactObj 进行双向绑定
 * 当 ReactObj 的值变化时，类属性也会更新；当类属性变化时，ReactObj 的值也会更新
 *
 * @param reactObj ReactObj 实例
 * @returns 属性装饰器函数
 *
 * @example
 * ```ts
 * class MyClass {
 *   @bindTwo(storeItem)
 *   myProperty: string = '';
 * }
 * ```
 */
declare function bindTwo<T>(reactObj: ReactObj<T>): (target: any, propertyKey: string) => void;

/**
 * 双向绑定函数，将一个对象的 value 与 ReactObj 双向绑定
 * @param target 具有 value 属性的对象
 * @param reactObj 可选的 ReactObj 实例，如果未提供则创建一个新的
 * @returns 返回使用的 ReactObj 实例
 *
 * @example
 * ```ts
 * // 使用已有的 ReactObj
 * const existingReactObj = new ReactObj<string>("初始값");
 * const inputElement = document.getElementById('input') as HTMLInputElement;
 * const reactObj = bindTwoWay(inputElement, existingReactObj);
 *
 * // 或创建新的 ReactObj
 * const newReactObj = bindTwoWay(inputElement);
 *
 * // 现在 input 的值变化会自动更新 reactObj，reactObj 的变化也会更新 input
 * ```
 */
declare function bindTwoWay<T>(target: {
    value: T;
}, reactObj?: ReactObj<T>): ReactObj<T>;

/**
 * 清理装饰器绑定 - 解除类实例上的所有绑定
 *
 * @param target 类实例
 *
 * @example
 * ```ts
 * class MyClass {
 *   @bindTwo(storeItem)
 *   myProperty: string = '';
 * }
 *
 * const instance = new MyClass();
 * cleanupBindings(instance); // 解除实例上的所有绑定
 * ```
 */
declare function cleanupBindings(target: any): void;

declare namespace decorator {
    export {
        bindOneWay,
        bindTwoWay,
        unbind,
        bindTwo,
        bindOne,
        cleanupBindings
    }
}
export { decorator }

/**
 * 库的基本信息，包含 package.json 中的信息
 */
export declare const info: {
    name: string;
    private: boolean;
    version: string;
    changelog: string;
    author: string;
    description: string;
    keywords: string[];
    repository: {
        type: string;
        url: string;
    };
    license: string;
    type: string;
    scripts: {
        dev: string;
        build: string;
        preview: string;
    };
    devDependencies: {
        typescript: string;
        vite: string;
    };
    main: string;
    module: string;
    typings: string;
    types: string;
    files: string[];
    dependencies: {
        "bare-emitter": string;
        "vite-plugin-dts": string;
    };
};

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
export declare class ReactObj<T> extends default_2 {
    private _value;
    private key;
    private autoSave;
    private bindingMap;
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
    constructor(initialValue: T, storageKey?: string, autoSave?: boolean);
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
    get value(): T;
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
    set value(newValue: T);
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
    triggerChange(): void;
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
    saveToStorage(): void;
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
    loadFromStorage(): boolean;
    /**
     * 从 localStorage 中删除对应的值
     *
     * @example
     * ```ts
     * const item = new ReactObj<string>("some value", "itemToDelete");
     * item.removeFromStorage(); // 从 localStorage 删除该项
     * ```
     */
    removeFromStorage(): void;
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
    bindOneWay(target: {
        value: T;
    }): () => void;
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
    bindTwoWay(target: {
        value: T;
    }): () => void;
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
    unbind(target: {
        value: T;
    }): void;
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
    setKey(key: string): void;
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
    setAutoSave(autoSave: boolean): void;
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
    getAutoSave(): boolean;
}

/**
 * Store 类用于管理多个值
 * 提供增删改查值的方法
 * 同时提供响应式功能，允许订阅特定键的变化
 * 并提供手动存储和读取整个 Store 数据到 localStorage 的功能
 */
export declare class Store extends default_2 {
    private items;
    private storageKey;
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
    constructor(storageKey?: string);
    /**
     * 添加一个值到 Store 中
     * @param key 标识值的唯一键
     * @param value 要添加的值
     *
     * @example
     * ```ts
     * const store = new Store();
     * store.set("greeting", "hello");
     * ```
     */
    set<T>(key: string, value: T): void;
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
    get<T>(key: string): T | undefined;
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
    has(key: string): boolean;
    /**
     * 根据键删除值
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
    remove(key: string): boolean;
    /**
     * 获取所有 StoreItem 的键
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
    keys(): string[];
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
    size(): number;
    /**
     * 清空 Store 中的所有值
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
    clear(): void;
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
    forEach(callbackFn: (value: any, key: string) => void): void;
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
    subscribe(key: string, callback: (newValue: any, oldValue: any) => void): void;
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
    unsubscribe(key: string, callback: (newValue: any, oldValue: any) => void): void;
    /**
     * 将整个 Store 的数据保存到指定的 localStorage 键下
     * 这会将整个 Store 的状态序列化并保存为一个键值对
     *
     * @example
     * ```ts
     * const store = new Store();
     * store.set("item1", "value1");
     * store.set("item2", "value2");
     *
     * store.saveToStorage(); // 将整个 Store 保存到 localStorage
     * // 或者使用构造函数时提供的键
     * ```
     */
    saveToStorage(): void;
    /**
     * 从指定的 localStorage 键加载整个 Store 的数据
     * 这会将之前保存的 Store 状态恢复
     *
     * @returns 如果成功加载则返回 true，否则返回 false
     *
     * @example
     * ```ts
     * const store = new Store("myStore");
     *
     * const loaded = store.loadFromStorage(); // 从 localStorage 加载整个 Store
     * if (loaded) {
     *   console.log("Store 加载成功");
     * }
     * ```
     */
    loadFromStorage(): boolean;
    /**
     * 从 localStorage 中删除整个 Store 的数据
     *
     * @example
     * ```ts
     * const store = new Store("myStore");
     * store.removeFromStorage(); // 从 localStorage 删除整个 Store 的数据
     * ```
     */
    removeFromStorage(): void;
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
    setStorageKey(key: string): void;
}

/**
 * 解绑函数，取消绑定关系
 * @param reactObj 绑定所用的 ReactObj 实例
 * @param target 绑定的目标对象
 *
 * @example
 * ```ts
 * const target = { value: "目标값" };
 * const reactObj = bindTwoWay(target);
 *
 * // 使用解绑函数取消绑定
 * unbind(reactObj, target);
 *
 * // 现在 reactObj 的变化不会影响 target
 * reactObj.value = "新값";
 * console.log(target.value); // 仍然是 "目标값"
 * ```
 */
declare function unbind<T>(reactObj: ReactObj<T>, target: {
    value: T;
}): void;

export { }
