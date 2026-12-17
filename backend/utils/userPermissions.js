const permissions = {
  admin: [
    "expense:view",
    "expense:create",
    
    "expense:delete",
    "balance:view",
    "settlement:create",
    "settlement:manage",

    "chores:view",
    "chores:create",
    "chores:update",
    "chores:delete",
    "chores:assign",
    "chores:complete",

    "members:view",
    "members:add",
    "members:remove",
    "members:update",
    "household:update",
    "household:remove"
  ],

  member: [
    "expense:view",
    "expense:create",
    "expense:delete",
    "balance:view",
    "settlement:create",

    "chores:view",
    "chores:complete",

    "members:view",
  ],
};

module.exports = permissions;