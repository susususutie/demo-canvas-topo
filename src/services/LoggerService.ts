/**
 * 日志级别枚举
 */
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

/**
 * 日志条目接口
 */
export interface LogEntry {
  timestamp: number
  level: LogLevel
  namespace: string
  action: string
  data: unknown
}

/**
 * 日志配置接口
 */
export interface LoggerConfig {
  /** 是否输出到控制台 */
  enableConsole: boolean
  /** 最低日志级别，低于此级别的日志将被忽略 */
  minLevel: LogLevel
  /** 最大日志历史记录数，0 表示无限制 */
  maxHistory: number
}

/**
 * 日志服务类 - 单例模式
 * 提供统一的日志管理功能
 */
export class LoggerService {
  private static instance: LoggerService | null = null
  private logs: LogEntry[] = []
  private config: LoggerConfig = {
    enableConsole: true,
    minLevel: LogLevel.INFO,
    maxHistory: 1000,
  }

  private constructor() {}

  /**
   * 获取 LoggerService 单例实例
   */
  static getInstance(): LoggerService {
    if (!LoggerService.instance) {
      LoggerService.instance = new LoggerService()
    }
    return LoggerService.instance
  }

  /**
   * 重置单例实例（用于测试）
   */
  static resetInstance(): void {
    LoggerService.instance = null
  }

  /**
   * 更新全局配置
   */
  setConfig(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config }
  }

  /**
   * 获取当前配置
   */
  getConfig(): LoggerConfig {
    return { ...this.config }
  }

  /**
   * 记录日志
   */
  log(namespace: string, action: string, data: unknown, level: LogLevel = LogLevel.INFO): void {
    // 检查日志级别
    if (!this.shouldLog(level)) {
      return
    }

    const entry: LogEntry = {
      timestamp: Date.now(),
      level,
      namespace,
      action,
      data,
    }

    this.logs.push(entry)

    // 限制历史记录数量
    if (this.config.maxHistory > 0 && this.logs.length > this.config.maxHistory) {
      this.logs.shift()
    }

    // 控制台输出
    if (this.config.enableConsole) {
      this.outputToConsole(entry)
    }
  }

  /**
   * 判断是否应该记录该级别的日志
   */
  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR]
    const currentIndex = levels.indexOf(level)
    const minIndex = levels.indexOf(this.config.minLevel)
    return currentIndex >= minIndex
  }

  /**
   * 输出到控制台
   */
  private outputToConsole(entry: LogEntry): void {
    const prefix = `[${entry.namespace}] ${entry.action}:`
    switch (entry.level) {
    case LogLevel.DEBUG:
      console.debug(prefix, entry.data)
      break
    case LogLevel.INFO:
      console.log(prefix, entry.data)
      break
    case LogLevel.WARN:
      console.warn(prefix, entry.data)
      break
    case LogLevel.ERROR:
      console.error(prefix, entry.data)
      break
    }
  }

  /**
   * 获取所有日志
   */
  getLogs(): LogEntry[] {
    return [...this.logs]
  }

  /**
   * 获取指定命名空间的日志
   */
  getLogsByNamespace(namespace: string): LogEntry[] {
    return this.logs.filter(log => log.namespace === namespace)
  }

  /**
   * 获取指定级别的日志
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level)
  }

  /**
   * 清除所有日志
   */
  clearLogs(): void {
    this.logs = []
  }

  /**
   * 清除指定命名空间的日志
   */
  clearLogsByNamespace(namespace: string): void {
    this.logs = this.logs.filter(log => log.namespace !== namespace)
  }

  /**
   * 获取日志数量
   */
  getLogCount(): number {
    return this.logs.length
  }
}

/**
 * Logger 实例接口
 * 提供特定命名空间的日志方法
 */
export interface Logger {
  /** 命名空间 */
  namespace: string
  /** 记录日志 */
  log(action: string, data: unknown): void
  /** 记录 debug 级别日志 */
  debug(action: string, data: unknown): void
  /** 记录 info 级别日志 */
  info(action: string, data: unknown): void
  /** 记录 warn 级别日志 */
  warn(action: string, data: unknown): void
  /** 记录 error 级别日志 */
  error(action: string, data: unknown): void
  /** 获取当前命名空间的日志 */
  getLogs(): LogEntry[]
  /** 清除当前命名空间的日志 */
  clearLogs(): void
}

/**
 * 创建命名空间 Logger 实例
 * @param namespace 日志命名空间
 * @returns Logger 实例
 */
export function createLogger(namespace: string): Logger {
  const service = LoggerService.getInstance()

  return {
    namespace,

    log(action: string, data: unknown): void {
      service.log(namespace, action, data, LogLevel.INFO)
    },

    debug(action: string, data: unknown): void {
      service.log(namespace, action, data, LogLevel.DEBUG)
    },

    info(action: string, data: unknown): void {
      service.log(namespace, action, data, LogLevel.INFO)
    },

    warn(action: string, data: unknown): void {
      service.log(namespace, action, data, LogLevel.WARN)
    },

    error(action: string, data: unknown): void {
      service.log(namespace, action, data, LogLevel.ERROR)
    },

    getLogs(): LogEntry[] {
      return service.getLogsByNamespace(namespace)
    },

    clearLogs(): void {
      service.clearLogsByNamespace(namespace)
    },
  }
}

// 默认导出
export default LoggerService
