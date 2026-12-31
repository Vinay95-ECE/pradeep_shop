import { User } from '../models/User.model';
import { Session } from '../models/Session.model';
import { NotFoundError, BadRequestError } from '../errors/AppError';
import { hashPassword } from '../utils/password.util';
import { Role } from '../types/roles';

export class UserService {
  async getUsers(params: { page?: number; limit?: number; search?: string; role?: string; status?: string }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (params.role) filter.role = params.role;
    if (params.status) filter.status = params.status;
    if (params.search) {
      filter.$or = [
        { email: { $regex: params.search, $options: 'i' } },
        { firstName: { $regex: params.search, $options: 'i' } },
        { lastName: { $regex: params.search, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).select('-passwordHash').skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrevious: page > 1
      }
    };
  }

  async createUser(data: { email: string; password: string; firstName: string; lastName: string; role: Role }) {
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) throw new BadRequestError('User with email already exists');

    const passwordHash = await hashPassword(data.password);
    const user = await User.create({
      email: data.email.toLowerCase(),
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      status: 'ACTIVE'
    });

    return user;
  }

  async updateUserRole(userId: string, role: Role) {
    const user = await User.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    user.role = role;
    await user.save();
    return user;
  }

  async toggleUserStatus(userId: string, status: 'ACTIVE' | 'INACTIVE' | 'DEACTIVATED') {
    const user = await User.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    user.status = status;
    await user.save();

    if (status !== 'ACTIVE') {
      await Session.updateMany({ userId: user._id }, { revokedAt: new Date() });
    }

    return user;
  }

  async getUserSessions(userId: string) {
    return Session.find({ userId, revokedAt: { $exists: false }, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 });
  }
}

export const userService = new UserService();
