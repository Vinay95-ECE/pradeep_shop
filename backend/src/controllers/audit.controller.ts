import { Request, Response, NextFunction } from 'express';
import { auditService } from '../services/audit.service';
import { sendSuccess } from '../utils/response.util';

export class AuditController {
  getLogs = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const action = req.query.action as string;
      const entity = req.query.entity as string;
      const userId = req.query.userId as string;

      const result = await auditService.getAuditLogs({ page, limit, action, entity, userId });
      return sendSuccess(res, result.logs, 'Audit logs fetched', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  };
}

export const auditController = new AuditController();
