import prisma from '../lib/prisma.js';
import { notFound } from '../utilities/httpError.js';

export const getAllTags = async () => {
    const tags = await prisma.tag.findMany({
        orderBy: { name: 'asc' },
    });
    return tags;
};

export const createTag = async (data) => {
    const { name } = data;
    const cleanName = name ? name.trim() : '';

    const tag = await prisma.tag.create({
        data: {
            name: cleanName
        },
    });
    return tag;
};

export const deleteTag = async (id) => {
    const existing = await prisma.tag.findUnique({ where: { id } });
    if (!existing) {
        throw notFound('Tag not found');
    }
    
    await prisma.tag.delete({ where: { id } });
    return { message: 'Tag deleted successfully' };
};