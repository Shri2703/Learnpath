import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as moduleService from '../services/module.service.js';

export const createModule = asyncHandler(async (req, res) => {
  const mod = await moduleService.createModule(req.params.courseId, req.body);
  sendSuccess(res, 201, 'Module created successfully', { module: mod });
});

export const updateModule = asyncHandler(async (req, res) => {
  const mod = await moduleService.updateModule(req.params.id, req.body);
  sendSuccess(res, 200, 'Module updated successfully', { module: mod });
});

export const deleteModule = asyncHandler(async (req, res) => {
  await moduleService.deleteModule(req.params.id);
  sendSuccess(res, 200, 'Module deleted successfully');
});

export const reorderModules = asyncHandler(async (req, res) => {
  const modules = await moduleService.reorderModules(req.params.courseId, req.body.orderedIds);
  sendSuccess(res, 200, 'Modules reordered successfully', { modules });
});
