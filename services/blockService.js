import { User, Block } from "../models/index.js";
import ApiError from "../utils/ApiError.js";

export const blockUserService = async (blockerId, blockedId) => {
    if (blockerId === blockedId) {
        throw new ApiError(400, "You cannot block yourself");
    }

    const userToBlock = await User.findByPk(blockedId);

    if (!userToBlock) {
        throw new ApiError(404, "User to block was not found");
    }

    const existingBlock = await Block.findOne({
        where: {
            blockerId,
            blockedId
        }
    });

    if (existingBlock) {
        throw new ApiError(409, "You have already blocked this user");
    }

    const block = await Block.create({
        blockerId,
        blockedId
    });

    return block;
};

export const unblockUserService = async (blockerId, blockedId) => {
    const block = await Block.findOne({
        where: {
            blockerId,
            blockedId
        }
    });

    if (!block) {
        throw new ApiError(404, "This user is not blocked");
    }

    await block.destroy();

    return {
        blockedId,
        unblocked: true
    };
};

export const getBlockedUsersService = async (blockerId) => {
    const blockedUsers = await Block.findAll({
        where: { blockerId },
        include: [
            {
                model: User,
                as: "blocked",
                attributes: [
                    "id",
                    "username",
                    "profilePicture"
                ]
            }
        ],
        order: [["createdAt", "DESC"]]
    });

    return blockedUsers;
};

export const checkUserBlockedService = async (blockerId, blockedId) => {
    const block = await Block.findOne({
        where: {
            blockerId,
            blockedId
        }
    });

    return {
        isBlocked: Boolean(block)
    };
};