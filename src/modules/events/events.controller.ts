import type { Request, Response } from "express";
import { eventService } from "./events.service";

const createEvent = async (req: Request, res: Response) => {
  console.log(req.body);

  try {
    const result = await eventService.createEventIntoDB(req.body, req.user!.id);

    return res.status(201).json({
      success: true,
      message: "Event created successfully!",
      //data: result.rows[0],
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message,
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  console.log("From Controller", req.user);
  try {
    //const search = req.query.search as string | undefined;

    //const result = await eventService.getAllEventsFromDB(search);
    const result = await eventService.getAllEventsFromDB();
    // console.log(result);
    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully!",
      data: result.rows,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message,
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // req.params.id

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid event Id!",
      });
    }

    const result = await eventService.getSingleEventFromDB(id as string);
    // console.log(result);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found!!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event retrieved successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const organizer_id = req.user?.id;

    if (!organizer_id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { id } = req.params;
    const result = await eventService.updateEventFromDB(
      req.body,
      id as string,
      organizer_id,
    );
    // console.log(result);

    /*if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found!!",
      });
    }*/

    return res.status(200).json({
      success: true,
      message: "Event updated successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error?.message,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const organizer_id = req.user?.id;

    if (!organizer_id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { id } = req.params;
    const result = await eventService.deleteEventFromDB(
      id as string,
      organizer_id,
    );
    // console.log(result);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found!!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error?.message,
    });
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
