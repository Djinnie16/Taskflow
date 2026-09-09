const { AppDataSource } = require('../config/data-source')

const crypto = require('crypto')

class TeamService {
    getTeamRepo() { return AppDataSource.getRepository('Team') }
    getTeamRepo() { return AppDataSource.getRepository('TeamMember') }
    getTeamRepo() { return AppDataSource.getRepository('TeamInvitation') }
    getTeamRepo() { return AppDataSource.getRepository('ProjectTeamShare') }
    getTeamRepo() { return AppDataSource.getRepository('User') }

    async createTeam({ name, description }, owner) {
        try {
            if (!name || !name.trim()) {
                throw new Error('Team name is required')
            }
            const team = this.getTeamRepo().create({
                name: name.trim(),
                description: description || '',
                owner: owner
            })

            const saved = await this.getTeamRepo().save(team)

            //Automatically add owner as member with role owner
            await this.getMemberRepo().save(
                this.getMemberRepo().create({
                    team: saved,
                    user: owner,
                    role: 'owner'
                })
            )

            return await this.getTeamById(saved.id, owner.id)
        } catch (error) {
            throw new Error(`Faoled to create team: ${error.message}`)
        }
    }
    async getMyTeams(userId) {
        try {
            return await this.getTeamRepo().createQueryBuilder('team')
                .innerJoin('team.members', 'member')
                .where('member.userId = :userId', { userId })
                .leftJoinAndSelect('team.owner', 'owner')
                .leftJoinAndSelect('team.members', 'members')
                .leftJoinAndSelect('members.user', 'memberUser')
                .orderBy('team.name', 'ASC')
                .getMany()
        } catch (error) {
            throw new Error(`Failed to fetch user teams: ${error.message}`)
        }
    }
    async getTeamById(teamId, userId) {
        try {
            const team = await this.getTeamRepo().findOne({
                where: { id: teamId },
                relations: {
                    owner: true,
                    members: { user: true },
                    sharedProjects: { project: true }
                }
            })
            if (!team) {
                throw new Error('Team not found')
            }
            const isMember = team.members.some(m => m.user.id === userId)
            if (!isMember) {
                throw new Error('You are not a member of this Team')
            }
            return team
        } catch (error) {
            throw new Error(`Failed to fetch team: ${error.message}`)
        }
    }
    async inviteUser(teamId, { email, userId }, inviter) {
        try {
            const team = await this.getTeamById(teamId, inviter.id)
            const membership = team.members.find(m => m.user.id === inviter.id)
            if (!['owner', 'admin'].includes(membership.role)) {
                throw new Error('You do not have the permission to invite members to this team')
            }
            let invitedUser = null
            if (userId) {
                invitedUser = await this.getUserRepo().findOneBy({ id: userId })
                if (!inviteUser) throw new Error('User not Found')
            } else if (email) {
                invitedUser = await this.getUserRepo().findOneBy({
                    eamil: email.toLowerCase().trim()
                })
            } else {
                throw new Error("Please provide the username or email")
            }
            if (invitedUser) {
                const already = await this.getMemberRepo().findOne({
                    where: { team: { id: teamId }, user: { id: invitedUser.id } }
                })
                if (already) throw new Error("User is already a member")
            }
            const token = crypto.randomBytes(32).toString('hex')
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

            const invite = this.getInviteRepo().create({
                team,
                invitedBy: inviter,
                invitedUser: invitedUser || null,
                email: email ? email.toLowerCase().trim() : invitedUser?.email,
                token,
                expiresAt
            })
            return await this.getInviteRepo().save(invite)
        } catch (error) {
            throw new Error(`Failed to invite user: ${error.message}`)
        }
    }
    async acceptInvitation(token, user) {
        try {
            const invite = await this.getInviteRepo().findOne({
                where: { token, status: 'pending' },
                relations: { team: true, invitedUser: true }
            })
            if (!invite) throw new Error('Invitation not found')
            if (new Date() > invite.expiresAt) {
                invite.status = 'expired'
                await this.getInviteRepo().save(invite)
                throw new Error('Invitation expired')
            }
            if (invite.invitedUser && invite.invitedUser.id === user.id) {
                throw new Error('This invite belongs to another user')
            }
            if (invite.email && invite.email !== user.email) {
                throw new Error('This invite belongs to another user')
            }
            await this.getMemberRepo().save({
                team: invite.team,
                user,
                role: 'member'
            })
            invite.status = 'accepted'
            await this.getInviteRepo().save(invite)
            return await this.getTeamById(invite.team.id, user.id)
        } catch (error) {
            throw new Error(`Failed to accept invitation: ${error.message}`)
        }
    }
    async sharedProjectWithTeam(projectId, teamId, permissions, sharer) {
        try {
            const projectRepo = AppDataSource.getRepository('Project')
            const project = await projectRepo.findOne({
                where: { id: projectId, user: { id: sharer.id } }
            })
            if (!project) throw new error('Project not found or you do not own it')
            const team = await this.getTeamById(teamId, sharer.id)
            const membership = team.members.find(m => m.user.id === sharer.id)
            if (!['owner', 'admin'].includes(membership.role)) {
                throw new Error('Only team owners or admins can share projects')
            }
            let share = await this.getShareRepo().findOne({
                where: { project: { id: projectId }, team: { id: teamId } }
            })
            if (share) {
                share.permission = permission || share.permission
            } else {
                share = this.getShareRepo().create({
                    project,
                    team,
                    sharedBy: sharer,
                    permission: permission || 'view'
                })
            }
            return await this.getShareRepo().save(share)
        } catch (error) {
            throw new Error(`Failed to share project with team: ${error.message}`)
        }
    }
    async getSharedProjectsForTeam(teamId, userId) {
        try {
            await this.getTeamById(teamId, userId) //verify access
            return await this.getSharedRepo().find({
                where: { team: { id: teamId } },
                relations: {
                    project: { tasks: true },
                    sharedBy: true
                }
            })
        }
        catch (error) {
            throw new Error(`Failed to load shared projects: ${error.message}`)
        }
    }
    async userCanAccessProject(userId, projectId, requiredPermission = 'view') {
        try {
            const project = await AppDataSource.getRepository('project').findOne({
                where: { id: projectId },
                relations: {
                    user: true,
                    teamShares: { team: { members: true } }
                }
            })
            if (!project) throw new Error('Project not found')
            if (project.user.id === userId) return true
            for (const share of project.teamShares || []) {
                const isMember = share.team.members.some(m => m.user.id === userId)
                if (isMember) {
                    if (requiredPermission === 'view') return true
                    if (requiredPermission === 'edit' && share.permission === 'edit') return true
                }
            }
            return false
        } catch (error) {
            throw new Error(`Failed to check project access: ${error.message}`)
        }
    }
}
module.exports = new TeamService()