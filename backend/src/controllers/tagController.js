import * as tagService from '../services/tagService.js';
import { asyncHandler } from '../utilities/asyncHandler.js';

const getAll = asyncHandler(async (request, response) => {
    const tags = await tagService.getAllTags();
    response.status(200).json({ tags });
});

const create = asyncHandler(async (request, response) => {
    const { name } = request.body;
    const tag = await tagService.createTag({ name });
    response.status(201).json({ tag });
});

const remove = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const result = await tagService.deleteTag(Number(id));
    response.status(200).json(result);
});

export { getAll, create, remove };