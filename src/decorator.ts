import ReactObj from "./ReactObj";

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
function bindOneWay<T>(target: { value: T }, reactObj?: ReactObj<T>): ReactObj<T> {
    const item = reactObj || new ReactObj<T>(target.value);
    item.bindOneWay(target);
    return item;
}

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
function bindTwoWay<T>(target: { value: T }, reactObj?: ReactObj<T>): ReactObj<T> {
    const item = reactObj || new ReactObj<T>(target.value);
    item.bindTwoWay(target);
    return item;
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
function unbind<T>(reactObj: ReactObj<T>, target: { value: T }): void {
    reactObj.unbind(target);
}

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
function bindTwo<T>(reactObj: ReactObj<T>) {
    return function (target: any, propertyKey: string) {
        // 存储原始值的私有属性名
        const privatePropertyKey = `__${propertyKey}_bindTwo`;

        // 监听 ReactObj 的变化
        const handleChange = (newValue: T) => {
            target[propertyKey] = newValue;
        };

        reactObj.on('change', handleChange);

        // 为属性创建 getter 和 setter
        Object.defineProperty(target, propertyKey, {
            get: function () {
                return this[privatePropertyKey];
            },
            set: function (newValue: T) {
                // 更新私有属性
                this[privatePropertyKey] = newValue;

                // 同步到 ReactObj（双向绑定）
                if (!Object.is(reactObj.value, newValue)) {
                    reactObj.value = newValue;
                }
            },
            enumerable: true,
            configurable: true
        });

        // 添加清理函数到实例上，用于解绑
        if (!target._bindTwoCleanupFns) {
            target._bindTwoCleanupFns = [];
        }

        target._bindTwoCleanupFns.push(() => {
            reactObj.off('change', handleChange);
        });
    };
}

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
function bindOne<T>(reactObj: ReactObj<T>) {
    return function (target: any, propertyKey: string) {
        // 存储原始值的私有属性名
        const privatePropertyKey = `__${propertyKey}_bindOne`;

        // 监听 ReactObj 的变化
        const handleChange = (newValue: T) => {
            target[propertyKey] = newValue;
        };

        reactObj.on('change', handleChange);

        // 为属性创建 getter 和 setter
        Object.defineProperty(target, propertyKey, {
            get: function () {
                return this[privatePropertyKey];
            },
            set: function (newValue: T) {
                // 不同步到 ReactObj（单向绑定），只更新本地值
                this[privatePropertyKey] = newValue;
            },
            enumerable: true,
            configurable: true
        });

        // 添加清理函数到实例上，用于解绑
        if (!target._bindOneCleanupFns) {
            target._bindOneCleanupFns = [];
        }

        target._bindOneCleanupFns.push(() => {
            reactObj.off('change', handleChange);
        });
    };
}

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
function cleanupBindings(target: any) {
    if (target._bindTwoCleanupFns) {
        target._bindTwoCleanupFns.forEach((cleanup: () => void) => cleanup());
        target._bindTwoCleanupFns = [];
    }

    if (target._bindOneCleanupFns) {
        target._bindOneCleanupFns.forEach((cleanup: () => void) => cleanup());
        target._bindOneCleanupFns = [];
    }
}
/**
 * 装饰器集合的默认导出对象
 */
export {
    bindOneWay,
    bindTwoWay,
    unbind,
    bindTwo,
    bindOne,
    cleanupBindings
};