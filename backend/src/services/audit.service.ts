import { AuditLog } from '../models/AuditLog.model';

export class AuditService {
  async getAuditLogs(params: { page?: number; limit?: number; action?: string; entity?: string; userId?: string }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (params.action) filter.action = params.action;
    if (params.entity) filter.entity = params.entity;
    if (params.userId) filter.userId = params.userId;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter).populate('userId', 'email firstName lastName role').skip(skip).limit(limit).sort({ createdAt: -1 }),
      AuditLog.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit);
    return { logs, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrevious: page > 1 } };
  }
}

export const auditService = new AuditService();
