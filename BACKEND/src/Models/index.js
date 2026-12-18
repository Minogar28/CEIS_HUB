const models = {
  User: require('./User'),
  Role: require('./Role'),
  Permission: require('./Permission'),
  UserRole: require('./UserRole'),
  RolePermission: require('./RolePermission'),
  PasswordReset: require('./PasswordReset'),
  Session: require('./Session'),
  AuditLog: require('./AuditLog'),
  DailyVisit: require('./DailyVisit'),
  BoardMember: require('./BoardMember'),
  BoardPeriod: require('./BoardPeriod'),
  SemesterRepresentative: require('./SemesterRepresentative'),
  Seedbed: require('./Seedbed'),
  SeedbedTutor: require('./SeedbedTutor'),
  SeedbedMember: require('./SeedbedMember'),
  SeedbedProject: require('./SeedbedProject'),
  SeedbedApplication: require('./SeedbedApplication'),
  Document: require('./Document'),
  News: require('./News'),
  Event: require('./Event'),
  EventRegistration: require('./EventRegistration'),
  ContactMessage: require('./ContactMessage'),
  MediaFile: require('./MediaFile'),
  Curriculum: require('./Curriculum'),
  CurriculumSubject: require('./CurriculumSubject'),
  StudyResource: require('./StudyResource'),
  SemesterTip: require('./SemesterTip'),
  SiteSetting: require('./SiteSetting'),
  Catalog: require('./Catalog'),
  GoogleIntegration: require('./GoogleIntegration'),
  Form: require('./Form'),
};

Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') model.associate(models);
});

module.exports = models;
