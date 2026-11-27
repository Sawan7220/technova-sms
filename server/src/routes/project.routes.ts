import express from 'express';
import { authenticate } from '../middleware/auth';
import { 
  createProject, 
  getProjects, 
  getProjectDetails, 
  updateProjectStatus, 
  addProjectMilestone, 
  updateMilestoneStatus, 
  addProjectFeedback,
  addProjectMember
} from '../controllers/project.controller';

const router = express.Router();

router.use(authenticate);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectDetails);
router.patch('/:id/status', updateProjectStatus);
router.post('/:id/members', addProjectMember);
router.post('/:id/milestones', addProjectMilestone);
router.patch('/:id/milestones/:milestoneId/status', updateMilestoneStatus);
router.post('/:id/feedback', addProjectFeedback);

export default router;
