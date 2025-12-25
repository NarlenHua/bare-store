import pkg from '../package.json' with { type: 'json' };
import ReactObj from './ReactObj';
import { bind, bindReactObj } from './utils';
import Store from './Store';

/**
 * 库的基本信息，包含 package.json 中的信息
 */
const info = pkg;

/**
 * bare-store 库的默认导出对象
 * 
 * 这个库提供了一个轻量级的状态管理解决方案，适用于浏览器环境和插件化系统
 * 
 * 主要功能：
 * - ReactObj: 提供响应式数据容器，支持监听和响应数据变化
 * - Store: 提供键值对存储，支持订阅特定键的变化
 * - bind/bindReactObj: 提供单向和双向绑定功能
 * 
 * @example
 * // ES6 导入方式
 * import BareStore from 'bare-store';
 * const { Store, ReactObj } = BareStore;
 * 
 * // 或者直接导入
 * import { Store, ReactObj, bind, bindReactObj } from 'bare-store';
 */
export {
    ReactObj,
    Store,
    bind,
    bindReactObj,
    info
};