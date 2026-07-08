# API Sync Feature

Processes bulk offline sync queues submitted by mobile reps, runs transactions, validates parameters, and handles conflicts.

## Structure

- `/services`: syncService (coordinates visit check-ins, signature updates, and sample decrements in a database transaction)
