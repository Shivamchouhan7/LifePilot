import { Application } from '../models/Application.js';
import { CalendarEvent } from '../models/CalendarEvent.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { toPlainDocument } from '../utils/schemaOptions.js';

function linkedEvent({ id, title, type, sourceType, sourceId, start }) {
  const startDate = new Date(start);
  return {
    id,
    title,
    type,
    sourceType,
    sourceId: String(sourceId),
    start: startDate,
    end: new Date(startDate.getTime() + 30 * 60 * 1000),
    isStandalone: false
  };
}

function dateInRange(value, fromDay, toDay) {
  return value && value >= fromDay && value <= toDay;
}

export const calendarService = {
  async getEvents(userId, range) {
    const start = new Date(range.start);
    const end = new Date(range.end);
    const fromDay = start.toISOString().slice(0, 10);
    const toDay = end.toISOString().slice(0, 10);
    const [tasks, applications, projects, standalone] = await Promise.all([
      Task.find({ userId, dueAt: { $gte: start, $lte: end } }),
      Application.find({
        userId,
        $or: [
          { interviewAt: { $gte: start, $lte: end } },
          { assessmentAt: { $gte: start, $lte: end } },
          { followUpDate: { $gte: fromDay, $lte: toDay } }
        ]
      }),
      Project.find({
        userId,
        $or: [
          { targetDate: { $gte: fromDay, $lte: toDay } },
          { 'milestones.dueDate': { $gte: fromDay, $lte: toDay } }
        ]
      }),
      CalendarEvent.find({ userId, start: { $gte: start, $lte: end } })
    ]);

    const events = [];
    for (const task of tasks) {
      events.push(linkedEvent({
        id: `task_${task.id}`, title: `Task: ${task.title}`, type: 'event-task',
        sourceType: 'task', sourceId: task.id, start: task.dueAt
      }));
    }

    for (const application of applications) {
      const entries = [
        ['interviewAt', 'event-interview', `Interview: ${application.company} (${application.jobTitle})`, 'interview'],
        ['assessmentAt', 'event-assessment', `Assessment: ${application.company}`, 'assessment'],
        ['followUpDate', 'event-followup', `Follow-up: ${application.company}`, 'followup']
      ];
      for (const [field, type, title, suffix] of entries) {
        const value = application[field];
        if (value && (field.endsWith('At')
          ? value >= start && value <= end
          : dateInRange(value, fromDay, toDay))) {
          events.push(linkedEvent({
            id: `app_${suffix}_${application.id}`, title, type,
            sourceType: 'application', sourceId: application.id,
            start: field.endsWith('At') ? value : `${value}T00:00:00.000Z`
          }));
        }
      }
    }

    for (const project of projects) {
      if (dateInRange(project.targetDate, fromDay, toDay)) {
        events.push(linkedEvent({
          id: `proj_deadline_${project.id}`, title: `Project Target: ${project.name}`,
          type: 'event-deadline', sourceType: 'project', sourceId: project.id,
          start: `${project.targetDate}T00:00:00.000Z`
        }));
      }
      for (const milestone of project.milestones) {
        if (dateInRange(milestone.dueDate, fromDay, toDay)) {
          events.push(linkedEvent({
            id: `proj_m_${milestone.id}`, title: `Milestone: ${project.name} - ${milestone.title}`,
            type: 'event-deadline', sourceType: 'project', sourceId: project.id,
            start: `${milestone.dueDate}T00:00:00.000Z`
          }));
        }
      }
    }

    for (const event of standalone) {
      const value = toPlainDocument(event);
      events.push({
        ...value,
        start: event.start,
        end: event.end,
        sourceType: 'calendarEvent',
        sourceId: value.id,
        isStandalone: true
      });
    }
    return events.sort((left, right) => left.start - right.start);
  }
};
